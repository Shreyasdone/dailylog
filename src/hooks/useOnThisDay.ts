import { useLiveQuery } from "dexie-react-hooks";
import { db, type Day } from "@/db";
import { sameMonthDay, todayKey } from "@/lib/dates";

/**
 * Up to N (default 3) past entries on the same calendar day, with
 * weighted randomness favoring more recent years.
 */
export function useOnThisDay(limit: number = 3) {
  return useLiveQuery<Day[]>(async () => {
    const today = todayKey();
    const allDays = await db.days.toArray();
    const matching = allDays
      .filter((d) => d.date < today && sameMonthDay(d.date, today))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (matching.length === 0) return [];

    // Take the most recent `limit * 3` candidates, then sample `limit`
    // with weights favoring newer years.
    const pool = matching.slice(0, Math.min(matching.length, limit * 3));
    const yearWeight = (date: string) => {
      const y = Number(date.slice(0, 4));
      // Heavier weight for recent years: linear-ish, max ~5x
      const cur = new Date().getFullYear();
      return Math.max(1, 6 - (cur - y));
    };

    const picked = new Set<string>();
    const result: Day[] = [];
    let safety = 0;
    while (result.length < limit && pool.length > result.length && safety++ < 50) {
      const totalWeight = pool
        .filter((p) => !picked.has(p.date))
        .reduce((s, p) => s + yearWeight(p.date), 0);
      if (totalWeight === 0) break;
      let r = Math.random() * totalWeight;
      for (const p of pool) {
        if (picked.has(p.date)) continue;
        r -= yearWeight(p.date);
        if (r <= 0) {
          picked.add(p.date);
          result.push(p);
          break;
        }
      }
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [limit]);
}
