import { useEffect, useMemo, useRef } from "react";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import { db, getTemplate, type Day, type DateKey, type TemplateDef } from "@/db";
import { dailyPrompt, dailyPrompts, type ReflectionPrompt } from "@/lib/prompts";
import { longDate } from "@/lib/dates";

interface FreeformEditorProps {
  date: DateKey;
  template: TemplateDef | null;
}

/**
 * Tiptap-backed freeform editor for a single day.
 *
 * Spec (locked):
 *  - H1 = today's date, frozen at open, editable, faint placeholder when empty
 *  - Body: freeform, seeded with the template's reflection prompts as H2 sections
 *  - Style B: prompts (H1/H2) and user text share weight and color
 *  - Auto-save: every change → day.freeformContent (Tiptap JSON) and
 *    day.freeformText (plain-text snippet for search/preview)
 *  - Cursor lands on the first blank line under the first prompt
 */
export function FreeformEditor({ date, template }: FreeformEditorProps) {
  const dayRef = useRef<Day | null>(null);
  const seededRef = useRef(false);

  // Compute the prompts to seed with, derived from the template.
  const seedPrompts = useMemo<ReflectionPrompt[]>(() => {
    if (!template) return [];
    const reflectionField = template.fields.find((f) => f.id === "reflection");
    if (!reflectionField) return [];
    if (reflectionField.promptId) {
      const p = dailyPrompt(date); // deterministic, ignores template hint for v1
      return [p];
    }
    const count = reflectionField.promptCount ?? 1;
    return dailyPrompts(date, count);
  }, [template, date]);

  // Load existing content; if none, we'll seed after editor mounts.
  const initialContent = useMemo<JSONContent | null>(() => null, [date, template]);

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent ?? { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class:
          "tiptap prose-base focus:outline-none min-h-[60vh] max-w-none " +
          "[&_h1]:text-3xl [&_h1]:font-serif [&_h1]:tracking-tight [&_h1]:font-normal " +
          "[&_h1]:my-4 " +
          "[&_h2]:text-base [&_h2]:font-medium [&_h2]:mt-6 [&_h2]:mb-1 " +
          "[&_p]:my-2 [&_p]:leading-relaxed",
      },
    },
    onUpdate({ editor }) {
      void persist(editor.getJSON(), editor.getText());
    },
    immediatelyRender: false,
  });

  // Load the day's content into the editor once both editor and day are ready.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const day = await db.days.get(date);
      if (cancelled || !editor) return;
      dayRef.current = day ?? null;

      if (day?.freeformContent) {
        editor.commands.setContent(day.freeformContent as JSONContent, false);
        seededRef.current = true;
        return;
      }

      // No content yet — seed it.
      const doc = buildSeedDoc(longDate(date), seedPrompts);
      editor.commands.setContent(doc, false);
      seededRef.current = true;

      // Move cursor to the first blank line under the first H2.
      const firstH2 = findFirstH2(editor.state.doc);
      if (firstH2 !== null) {
        const paraPos = firstH2 + 1;
        editor.commands.setTextSelection(paraPos);
        editor.commands.focus();
      } else {
        editor.commands.focus("start");
      }

      // Persist the seed immediately so the day record exists with content.
      void persist(editor.getJSON(), editor.getText());
    })();
    return () => {
      cancelled = true;
    };
    // We intentionally only run this when editor/date/template swap; do not re-run on every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, date, template?.id]);

  if (!editor) {
    return (
      <div className="text-muted-foreground py-8 text-center text-sm">Loading…</div>
    );
  }

  return (
    <div className="border-border bg-card rounded-lg border p-6 sm:p-8">
      <EditorContent editor={editor} />
    </div>
  );

  async function persist(json: JSONContent, text: string) {
    const now = Date.now();
    const existing = await db.days.get(date);
    if (!existing) {
      const fresh: Day = {
        date,
        mode: template ? "template" : "freeform",
        templateId: template?.id ?? null,
        reflections: [],
        freeformContent: json,
        freeformText: text.slice(0, 500),
        tags: [],
        highlight: "",
        createdAt: now,
        updatedAt: now,
      };
      await db.days.put(fresh);
      dayRef.current = fresh;
    } else {
      await db.days.update(date, {
        freeformContent: json,
        freeformText: text.slice(0, 500),
        mode: template ? "template" : existing.mode === "template" ? existing.mode : "freeform",
        templateId: template ? template.id : existing.templateId,
        updatedAt: now,
      });
      dayRef.current = { ...existing, freeformContent: json, freeformText: text.slice(0, 500) };
    }
  }
}

/** Find the position just after the first H2 node's opening tag. */
function findFirstH2(doc: ProseMirrorNode) {
  let pos = 0;
  for (let i = 0; i < doc.childCount; i++) {
    const node = doc.child(i);
    pos += 1; // account for the node's opening token
    if (node.type.name === "heading" && node.attrs.level === 2) {
      // Return position right after the heading's opening token.
      return pos - 1;
    }
    pos += node.content.size;
  }
  return null;
}

function buildSeedDoc(title: string, prompts: ReflectionPrompt[]): JSONContent {
  const blocks: JSONContent[] = [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: title }] },
  ];
  if (prompts.length === 0) {
    blocks.push({ type: "paragraph" });
    return { type: "doc", content: blocks };
  }
  for (const p of prompts) {
    blocks.push({
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: p.text }],
    });
    blocks.push({ type: "paragraph" });
  }
  return { type: "doc", content: blocks };
}

/** Re-export so callers don't need to import the helper. */
export { getTemplate as resolveTemplate };
