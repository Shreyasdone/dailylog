import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { X } from "lucide-react";
import { db } from "@/db";
import { prettyDate } from "@/lib/dates";

interface HistoryPanelProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Side panel that slides in from the right. Lists all days the user has written.
 * Each row: date (pretty) + highlight preview. Tap → navigate to /:date + close.
 */
export function HistoryPanel({ open, onClose }: HistoryPanelProps) {
  const navigate = useNavigate();

  const days = useLiveQuery(
    async () => {
      const all = await db.days.toArray();
      return all.sort((a, b) => (a.date < b.date ? 1 : -1));
    },
    [],
    [],
  );

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close history"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-label="History"
        className="bg-card text-card-foreground border-border absolute top-0 right-0 flex h-full w-full max-w-sm flex-col border-l shadow-xl"
      >
        <div className="border-border flex h-12 items-center justify-between border-b px-4">
          <span className="text-sm font-medium">History</span>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground -mr-2 rounded p-2"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {days.length === 0 ? (
            <p className="text-muted-foreground px-4 py-8 text-center text-sm">
              No entries yet.
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {days.map((d) => (
                <li key={d.date}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/${d.date}`);
                    }}
                    className="hover:bg-muted/50 block w-full px-4 py-3 text-left"
                  >
                    <div className="text-foreground text-sm font-medium">
                      {prettyDate(d.date)}
                    </div>
                    {d.highlight ? (
                      <div className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
                        {d.highlight}
                      </div>
                    ) : (
                      <div className="text-muted-foreground/60 mt-0.5 text-xs italic">
                        No highlight
                      </div>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
