import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import { computeStreaks } from "@/lib/streaks";
import { lastNKeys, todayKey } from "@/lib/dates";

/** Current & best streaks based on days that have an entry. */
export function useStreaks() {
  return useLiveQuery(async () => {
    const allKeys = await db.days.toCollection().primaryKeys() as string[];
    return computeStreaks(allKeys);
  }, []);
}

/** Habit-completion streak: a day counts when every non-archived habit is checked. */
export function useHabitStreak() {
  return useLiveQuery(async () => {
    const [habits, checks, days] = await Promise.all([
      db.habits.toArray(),
      db.habitChecks.toArray(),
      db.days.toArray(),
    ]);
    const active = habits.filter((h) => !h.archived);
    if (active.length === 0) return { current: 0, best: 0 };
    const activeIds = new Set(active.map((h) => h.id));

    const checksByDate = new Map<string, Set<number>>();
    for (const c of checks) {
      if (!activeIds.has(c.habitId)) continue;
      const set = checksByDate.get(c.date) ?? new Set<number>();
      set.add(c.habitId);
      checksByDate.set(c.date, set);
    }

    // Day qualifies only if it's an entry day AND has all habits checked
    const qualifying: string[] = [];
    for (const d of days) {
      const set = checksByDate.get(d.date);
      if (set && active.every((h) => set.has(h.id))) {
        qualifying.push(d.date);
      }
    }
    return computeStreaks(qualifying);
  }, []);
}

/** Total days logged in the last N days (for the "nudges" banner). */
export function useDaysLoggedInLast(days: number = 3) {
  return useLiveQuery(async () => {
    const keys = await db.days.toCollection().primaryKeys() as string[];
    const set = new Set(keys);
    const window = lastNKeys(days);
    return window.filter((k) => set.has(k)).length;
  }, [days]);
}

/** True if the user has logged today. */
export function useHasLoggedToday() {
  return useLiveQuery(() => db.days.get(todayKey()).then((d) => !!d), []);
}
