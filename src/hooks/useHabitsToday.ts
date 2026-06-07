import { useLiveQuery } from "dexie-react-hooks";
import { db, type Habit, type HabitCheck } from "@/db";

export interface HabitWithCheck {
  habit: Habit;
  checked: boolean;
}

/** All non-archived habits for a given date, with their checked state. */
export function useHabitsToday(date: string): HabitWithCheck[] | undefined {
  const habits = useLiveQuery(
    async () => db.habits.where("archived").equals(0).sortBy("order"),
    [],
  );
  const checks = useLiveQuery(
    async () => db.habitChecks.where("date").equals(date).toArray(),
    [date],
  );
  if (!habits || !checks) return undefined;
  const checkedIds = new Set(checks.map((c) => c.habitId));
  return habits.map((h) => ({ habit: h, checked: checkedIds.has(h.id) }));
}

/** Toggle a habit check for a given date. Idempotent. */
export async function toggleHabitCheck(habitId: number, date: string): Promise<void> {
  await db.transaction("rw", db.habitChecks, async () => {
    const existing = await db.habitChecks
      .where("[habitId+date]")
      .equals([habitId, date])
      .first();
    if (existing) {
      await db.habitChecks.delete(existing.id);
    } else {
      await db.habitChecks.add({
        id: 0 as never, // auto-increment via ++id
        habitId,
        date,
        createdAt: Date.now(),
      } as HabitCheck);
    }
  });
}
