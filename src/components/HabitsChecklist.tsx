import { Check } from "lucide-react";
import { useHabitsToday, toggleHabitCheck } from "@/hooks/useHabitsToday";
import { todayKey } from "@/lib/dates";

interface HabitsChecklistProps {
  date?: string;
}

/** A day's habits checklist. Tap to toggle. Reuses the 3 seeded defaults. */
export function HabitsChecklist({ date = todayKey() }: HabitsChecklistProps) {
  const habits = useHabitsToday(date);

  if (!habits) {
    return <div className="text-muted-foreground text-xs">Loading habits…</div>;
  }

  if (habits.length === 0) {
    return null; // no habits seeded yet
  }

  return (
    <section className="space-y-2">
      <h2 className="text-muted-foreground text-xs uppercase tracking-wide">Habits</h2>
      <ul className="space-y-1.5">
        {habits.map(({ habit, checked }) => (
          <li key={habit.id}>
            <button
              type="button"
              onClick={() => toggleHabitCheck(habit.id, date)}
              className="border-border bg-card hover:bg-muted/40 flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors"
            >
              <span
                className={
                  "flex h-5 w-5 items-center justify-center rounded border " +
                  (checked
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background")
                }
                aria-hidden
              >
                {checked && <Check className="h-3 w-3" />}
              </span>
              <span className="text-foreground text-sm">{habit.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
