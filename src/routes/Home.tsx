import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, BUILT_IN_TEMPLATES } from "@/db";
import { todayKey } from "@/lib/dates";
import { TemplateCard } from "@/components/TemplateCard";
import { QuickLogBar } from "@/components/QuickLogBar";

/**
 * Home screen.
 *  - On first run (no days in DB), redirect to today's editor.
 *  - Otherwise: Start blank, "For now · morning/evening" label, lead card,
 *    2 smaller cards, History link in the corner.
 */
export function Home() {
  const navigate = useNavigate();

  const days = useLiveQuery(() => db.days.toArray(), []);

  // First-run check: if no days exist, go straight to today's editor.
  useEffect(() => {
    if (days && days.length === 0) {
      navigate(`/${todayKey()}`, { replace: true });
    }
  }, [days, navigate]);

  // Don't render home if we're redirecting.
  if (days === undefined || days.length === 0) {
    return null;
  }

  const mode = currentMode();
  const order = mode === "evening" ? ["default", "quick", "deep"] : ["default", "quick", "deep"];
  // Morning leads with default, evening leads with deep. Quick is always middle.
  const leadId = mode === "evening" ? "deep" : "default";
  const lead = BUILT_IN_TEMPLATES.find((t) => t.id === leadId)!;
  const rest = BUILT_IN_TEMPLATES
    .filter((t) => t.id !== leadId)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => navigate(`/${todayKey()}`)}
        className="text-foreground hover:text-foreground/70 -ml-1 inline-block px-1 text-left text-base font-medium"
      >
        Start blank
      </button>

      <div>
        <p className="text-muted-foreground text-xs uppercase tracking-wide">
          For now · {mode}
        </p>

        <div className="mt-4">
          <TemplateCard template={lead} lead />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rest.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              onClick={() => navigate(`/${todayKey()}?template=${t.id}`)}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={openHistory}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          History
        </button>
      </div>

      <QuickLogBar />
    </div>
  );
}

/** Morning before 5pm local, evening at/after. */
function currentMode(): "morning" | "evening" {
  return new Date().getHours() >= 17 ? "evening" : "morning";
}

function openHistory() {
  const url = new URL(window.location.href);
  url.searchParams.set("history", "open");
  window.history.pushState({}, "", url.toString());
  window.dispatchEvent(new Event("dl:history"));
}
