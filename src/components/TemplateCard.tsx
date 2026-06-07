import { useNavigate } from "react-router-dom";
import { todayKey } from "@/lib/dates";
import type { TemplateDef } from "@/db";

interface TemplateCardProps {
  template: TemplateDef;
  lead?: boolean;
  onClick?: () => void;
}

/**
 * A template card on the home screen.
 *  - Lead card: full-width, name + emoji + one-line description.
 *  - Smaller cards: name + emoji + 2-line description, clickable.
 */
export function TemplateCard({ template, lead = false, onClick }: TemplateCardProps) {
  const navigate = useNavigate();

  function handleClick() {
    if (onClick) onClick();
    else navigate(`/${todayKey()}?template=${template.id}`);
  }

  if (lead) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="border-border bg-card hover:bg-muted/40 flex w-full items-center gap-4 rounded-lg border p-5 text-left transition-colors"
      >
        <span className="text-3xl" aria-hidden>
          {template.emoji}
        </span>
        <div className="min-w-0">
          <div className="text-foreground text-base font-medium">{template.name}</div>
          <div className="text-muted-foreground mt-0.5 text-sm">{template.description}</div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="border-border bg-card hover:bg-muted/40 flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors"
    >
      <span className="text-2xl" aria-hidden>
        {template.emoji}
      </span>
      <div className="min-w-0">
        <div className="text-foreground text-sm font-medium">{template.name}</div>
        <div className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
          {template.description}
        </div>
      </div>
    </button>
  );
}
