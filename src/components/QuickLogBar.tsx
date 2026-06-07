import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import { todayKey } from "@/lib/dates";

const MOOD_FACES = ["😞", "😕", "😐", "🙂", "😄"] as const;
const ENERGY_FACES = ["🪫", "🔋", "⚡️", "💪", "🚀"] as const;

type Level = 1 | 2 | 3 | 4 | 5;

/**
 * Quick-log bar at the bottom of the home screen.
 * One row: 5 mood taps, then 5 energy taps. Today's value is highlighted;
 * tapping a different face overwrites it. Does not open the editor.
 */
export function QuickLogBar() {
  const date = todayKey();
  const mood = useLiveQuery(
    async () => {
      const all = await db.moods.where("date").equals(date).toArray();
      if (all.length === 0) return null;
      return all.sort((a, b) => b.timestamp - a.timestamp)[0]!;
    },
    [date],
  );
  const energy = useLiveQuery(
    async () => {
      const all = await db.energyEntries.where("date").equals(date).toArray();
      if (all.length === 0) return null;
      return all.sort((a, b) => b.timestamp - a.timestamp)[0]!;
    },
    [date],
  );

  async function set(kind: "mood" | "energy", level: Level) {
    const now = Date.now();
    const table = kind === "mood" ? db.moods : db.energyEntries;
    await table.where("date").equals(date).delete();
    await table.add({ date, level, timestamp: now });
  }

  return (
    <div className="border-border bg-card flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:gap-6">
      <span className="text-muted-foreground text-xs uppercase tracking-wide">How are you?</span>

      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground mr-1 text-xs">Mood</span>
        {MOOD_FACES.map((face, i) => {
          const level = (i + 1) as Level;
          const active = mood?.level === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => set("mood", level)}
              className={
                "border-border bg-background hover:bg-muted/60 flex h-8 w-8 items-center justify-center rounded-md border text-base transition-colors" +
                (active ? " ring-2 ring-foreground/60" : "")
              }
              aria-label={`Mood ${level}`}
              aria-pressed={active}
              title={`${level}`}
            >
              {face}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground mr-1 text-xs">Energy</span>
        {ENERGY_FACES.map((face, i) => {
          const level = (i + 1) as Level;
          const active = energy?.level === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => set("energy", level)}
              className={
                "border-border bg-background hover:bg-muted/60 flex h-8 w-8 items-center justify-center rounded-md border text-base transition-colors" +
                (active ? " ring-2 ring-foreground/60" : "")
              }
              aria-label={`Energy ${level}`}
              aria-pressed={active}
              title={`${level}`}
            >
              {face}
            </button>
          );
        })}
      </div>
    </div>
  );
}
