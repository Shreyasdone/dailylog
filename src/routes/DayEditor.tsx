import { Link, useParams, useSearchParams } from "react-router-dom";
import { getTemplate } from "@/db";
import { FreeformEditor } from "@/components/FreeformEditor";
import { RatingPicker } from "@/components/RatingPicker";
import { HabitsChecklist } from "@/components/HabitsChecklist";
import { HighlightInput } from "@/components/HighlightInput";

/**
 * Day editor route: /:date
 *  - Above the freeform body: Mood + Energy pickers.
 *  - The Tiptap freeform body (with seeded H1 + template prompts).
 *  - Below the body: Habits checklist + Highlight one-liner.
 *  - Back link returns home.
 *  - ?template=quick|default|deep seeds the body with that template's prompts.
 */
export function DayEditor() {
  const { date = "" } = useParams<{ date: string }>();
  const [search] = useSearchParams();
  const templateId = search.get("template");
  const template = getTemplate(templateId);

  return (
    <div className="space-y-6">
      <Link to="/" className="text-muted-foreground hover:text-foreground text-xs">
        ← Back
      </Link>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <RatingPicker date={date} kind="mood" label="Mood" />
        <RatingPicker date={date} kind="energy" label="Energy" />
      </div>

      <FreeformEditor date={date} template={template} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <HabitsChecklist date={date} />
        <HighlightInput date={date} />
      </div>
    </div>
  );
}
