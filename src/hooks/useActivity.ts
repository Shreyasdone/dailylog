import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import { format, startOfWeek, subDays, addDays } from "date-fns";

export type Intensity = 0 | 1 | 2 | 3 | 4;

export interface HeatmapCell {
  date: string;
  intensity: Intensity;
  hasMood: boolean;
  hasIntentionDone: boolean;
  hasReflection: boolean;
}

export interface HeatmapWeek {
  start: string; // YYYY-MM-DD of the week-start
  days: HeatmapCell[];
}

const WEEK_OPTS = { weekStartsOn: 1 as const };

/**
 * Build a GitHub-style heatmap of the last `weeks` weeks (default 53).
 * Each cell is one day; intensity is a 0–4 score.
 */
export function useActivityHeatmap(weeks: number = 53) {
  return useLiveQuery<HeatmapWeek[]>(async () => {
    const today = new Date();
    const endWeekStart = startOfWeek(today, WEEK_OPTS);
    const startWeekStart = subDays(endWeekStart, (weeks - 1) * 7);

    // Pre-compute the date keys we care about
    const dateKeys: string[] = [];
    const weekStarts: string[] = [];
    for (let w = 0; w < weeks; w++) {
      const ws = addDays(startWeekStart, w * 7);
      weekStarts.push(format(ws, "yyyy-MM-dd"));
      for (let d = 0; d < 7; d++) {
        dateKeys.push(format(addDays(ws, d), "yyyy-MM-dd"));
      }
    }

    const [days, moods, energy, habits, habitChecks, allIntentions, reflections] =
      await Promise.all([
        db.days.where("date").anyOf(dateKeys).toArray(),
        db.moods.where("date").anyOf(dateKeys).toArray(),
        db.energyEntries.where("date").anyOf(dateKeys).toArray(),
        db.habits.where("archived").equals(0).toArray(),
        db.habitChecks.where("date").anyOf(dateKeys).toArray(),
        // `intentions` is not indexed by `done` alone (only `[date+done]`),
        // so we filter in memory. Bounded by total intentions, which is small.
        db.intentions.toArray(),
        db.days
          .where("date")
          .anyOf(dateKeys)
          .filter((d) => d.reflections.length > 0 && d.reflections.some((r) => r.text.trim() !== ""))
          .toArray(),
      ]);

    const dayMap = new Map(days.map((d) => [d.date, d]));
    const moodSet = new Set(moods.map((m) => m.date));
    const energySet = new Set(energy.map((e) => e.date));
    const intentionDoneSet = new Set(
      allIntentions.filter((i) => i.done === 1).map((i) => i.date),
    );
    const reflectionSet = new Set(reflections.map((d) => d.date));

    // Build a set of dates that have every active habit checked.
    const activeHabitIds = new Set(habits.map((h) => h.id));
    const checksByDate = new Map<string, Set<number>>();
    for (const c of habitChecks) {
      if (!activeHabitIds.has(c.habitId)) continue;
      const set = checksByDate.get(c.date) ?? new Set<number>();
      set.add(c.habitId);
      checksByDate.set(c.date, set);
    }
    const allHabitsChecked = new Set<string>();
    if (activeHabitIds.size > 0) {
      for (const [date, set] of checksByDate) {
        if (activeHabitIds.size === set.size) allHabitsChecked.add(date);
      }
    }

    const cellFor = (date: string): HeatmapCell => {
      const hasEntry = dayMap.has(date);
      const hasMood = moodSet.has(date);
      const hasEnergy = energySet.has(date);
      const hasIntentionDone = intentionDoneSet.has(date);
      const hasReflection = reflectionSet.has(date);

      let intensity: Intensity = 0;
      if (hasEntry) intensity = 1;
      if (hasMood) intensity = 2;
      if (hasEnergy) intensity = 3;
      if (allHabitsChecked.has(date)) intensity = 4;
      return { date, intensity, hasMood, hasIntentionDone, hasReflection };
    };

    return weekStarts.map((start) => {
      const days: HeatmapCell[] = [];
      for (let d = 0; d < 7; d++) {
        const date = format(addDays(new Date(start), d), "yyyy-MM-dd");
        days.push(cellFor(date));
      }
      return { start, days };
    });
  }, [weeks]);
}
