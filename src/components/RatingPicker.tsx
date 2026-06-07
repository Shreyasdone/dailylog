import { useLiveQuery } from "dexie-react-hooks";
import { format } from "date-fns";
import { db } from "@/db";

interface RatingPickerProps {
  date: string;
  kind: "mood" | "energy";
  label: string;
}

// Mood: 1–5 face ladder (a feelings scale).
const MOOD_FACES = ["😞", "😕", "😐", "🙂", "😄"] as const;
// Energy: 1–5 battery ladder (separate scale — you can be happy but tired).
const ENERGY_FACES = ["🪫", "🔋", "⚡️", "💪", "🚀"] as const;

/**
 * One entry per day, per kind. Tap a level to set it; tap the same one or a
 * different one to change it. The day's current value is highlighted; the
 * timestamp of the most recent update is shown beneath.
 */
export function RatingPicker({ date, kind, label }: RatingPickerProps) {
  const table = kind === "mood" ? db.moods : db.energyEntries;
  const faces = kind === "mood" ? MOOD_FACES : ENERGY_FACES;

  const current = useLiveQuery(
    async () => {
      const all = await table.where("date").equals(date).toArray();
      if (all.length === 0) return null;
      // The latest update wins (defensive — there should only be one row per day now).
      return all.sort((a, b) => b.timestamp - a.timestamp)[0]!;
    },
    [date, kind],
  );

  async function set(level: 1 | 2 | 3 | 4 | 5) {
    const now = Date.now();
    // Always overwrite: keep a single row per day, per kind.
    await table.where("date").equals(date).delete();
    await table.add({ date, level, timestamp: now });
  }

  return (
    <section className="space-y-2">
      <h2 className="text-muted-foreground text-xs uppercase tracking-wide">{label}</h2>
      <div className="flex gap-1.5">
        {([1, 2, 3, 4, 5] as const).map((n) => {
          const isCurrent = current?.level === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => set(n)}
              className={
                "border-border bg-card hover:bg-muted/60 flex h-10 w-10 items-center justify-center rounded-md border text-lg transition-colors" +
                (isCurrent
                  ? " ring-2 ring-foreground/60"
                  : " ring-0")
              }
              aria-label={`${label} ${n}`}
              aria-pressed={isCurrent}
              title={`${n}`}
            >
              {faces[n - 1]}
            </button>
          );
        })}
      </div>
      {current && (
        <p className="text-muted-foreground text-xs">
          {format(current.timestamp, "h:mma")}
        </p>
      )}
    </section>
  );
}
