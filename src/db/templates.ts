/* ------------------------------------------------------------------ */
/*  Built-in entry templates                                           */
/* ------------------------------------------------------------------ */

export type TemplateFieldId =
  | "mood"
  | "highlight"
  | "habits"
  | "intentions"
  | "openLoops"
  | "reflection";

export interface TemplateField {
  id: TemplateFieldId;
  label: string;
  hint?: string;
  /** If set, this field carries a single reflection prompt. */
  promptId?: string;
  /** Reflection field: count = how many prompts to show. */
  promptCount?: number;
}

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  fields: TemplateField[];
}

export const BUILT_IN_TEMPLATES: TemplateDef[] = [
  {
    id: "quick",
    name: "Quick Day",
    description: "A 30-second log: your mood and one highlight.",
    emoji: "⚡",
    fields: [
      { id: "mood", label: "How are you feeling right now?" },
      { id: "highlight", label: "One highlight from today" },
    ],
  },
  {
    id: "default",
    name: "Default Day",
    description: "Mood, habits, intentions, and a single reflection.",
    emoji: "📓",
    fields: [
      { id: "mood", label: "Mood" },
      { id: "habits", label: "Habits" },
      { id: "intentions", label: "Daily intentions", hint: "Up to 3" },
      {
        id: "reflection",
        label: "Reflection",
        promptId: "what-went-well",
        promptCount: 1,
      },
    ],
  },
  {
    id: "deep",
    name: "Deep Reflection",
    description: "A longer end-of-day review with multiple prompts.",
    emoji: "🌊",
    fields: [
      { id: "mood", label: "Mood" },
      { id: "habits", label: "Habits" },
      { id: "intentions", label: "Daily intentions" },
      { id: "openLoops", label: "Open loops", hint: "Anything unresolved" },
      {
        id: "reflection",
        label: "Reflection",
        promptCount: 4,
      },
    ],
  },
];

const TEMPLATE_BY_ID = new Map(BUILT_IN_TEMPLATES.map((t) => [t.id, t]));

export function getTemplate(id: string | null | undefined): TemplateDef | null {
  if (!id) return null;
  return TEMPLATE_BY_ID.get(id) ?? null;
}
