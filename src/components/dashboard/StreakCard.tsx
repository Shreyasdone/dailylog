import { useLiveQuery } from "dexie-react-hooks";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isFuture } from "date-fns";
import { Check } from "lucide-react";
import { db } from "@/db";
import { useStreaks, useHabitStreak } from "@/hooks/useStreaks";

/** Top of the dashboard: current + best entry streak, habit streak, and a calendar
 *  of the current month with green ticks on logged days. */
export function StreakCard() {
  const entry = useStreaks();
  const habit = useHabitStreak();

  return (
    <section className="border-border bg-card rounded-lg border p-5">
      <h2 className="text-muted-foreground mb-4 text-xs uppercase tracking-wide">Streaks</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Entry streak" current={entry?.current} best={entry?.best} />
          <Stat label="Habit streak" current={habit?.current} best={habit?.best} />
        </div>
        <LoggedCalendar />
      </div>
    </section>
  );
}

function Stat({ label, current, best }: { label: string; current?: number; best?: number }) {
  return (
    <div>
      <div className="text-muted-foreground text-xs">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-foreground text-3xl font-light tabular-nums">
          {current ?? 0}
        </span>
        <span className="text-muted-foreground text-xs">current</span>
      </div>
      <div className="text-muted-foreground mt-0.5 text-xs tabular-nums">
        best: {best ?? 0}
      </div>
    </div>
  );
}

const WEEKDAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"] as const;

/**
 * A small monthly calendar for the current month. Each cell is a day.
 *  - Logged days: green check on a muted-green background.
 *  - Today: outlined.
 *  - Future days: dimmed.
 */
function LoggedCalendar() {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Build a date-key → has-entry map for this month.
  const loggedKeys = useLiveQuery(
    async () => {
      const monthDays = await db.days
        .where("date")
        .between(format(monthStart, "yyyy-MM-dd"), format(monthEnd, "yyyy-MM-dd"), true, true)
        .toArray();
      return new Set(monthDays.map((d) => d.date));
    },
    [format(monthStart, "yyyy-MM-dd"), format(monthEnd, "yyyy-MM-dd")],
  );

  // Pad start so the 1st of the month lines up under its weekday header.
  // Sunday-first: getDay() returns 0..6 with Sunday=0.
  const firstDayOfWeek = getDay(monthStart);
  const paddedDays: (Date | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...days,
  ];
  // Pad end to fill the last row.
  while (paddedDays.length % 7 !== 0) paddedDays.push(null);

  return (
    <div className="min-w-0">
      <div className="text-muted-foreground mb-2 text-xs">
        {format(today, "MMMM yyyy")}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_HEADERS.map((d, i) => (
          <div
            key={i}
            className="text-muted-foreground/70 text-center text-[10px] font-medium uppercase"
          >
            {d}
          </div>
        ))}
        {paddedDays.map((day, i) => {
          if (!day) {
            return <div key={i} className="h-7 w-7" />;
          }
          const key = format(day, "yyyy-MM-dd");
          const logged = loggedKeys?.has(key);
          const future = isFuture(day) && !isToday(day);
          const today_ = isToday(day);
          return (
            <div
              key={i}
              className={
                "flex h-7 w-7 items-center justify-center rounded text-[10px] " +
                (logged
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                  : future
                    ? "text-muted-foreground/30"
                    : "text-muted-foreground") +
                (today_ ? " ring-1 ring-foreground/40" : "")
              }
              title={logged ? `${key} · logged` : key}
            >
              {logged ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span>{format(day, "d")}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
