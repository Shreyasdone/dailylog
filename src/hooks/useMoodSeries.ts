import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import { lastNKeys } from "@/lib/dates";

export interface MoodPoint {
  date: string;
  mood: number | null;
  count: number;
}

/** Average mood per day for the last N days, with `null` for days with no entries. */
export function useMoodSeries(days: number) {
  return useLiveQuery<MoodPoint[]>(async () => {
    const keys = lastNKeys(days);
    const moods = await db.moods.where("date").anyOf(keys).toArray();
    const byDate = new Map<string, number[]>();
    for (const m of moods) {
      const arr = byDate.get(m.date) ?? [];
      arr.push(m.level);
      byDate.set(m.date, arr);
    }
    return keys.map((k) => {
      const arr = byDate.get(k);
      if (!arr || arr.length === 0) return { date: k, mood: null, count: 0 };
      const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
      return { date: k, mood: Math.round(avg * 10) / 10, count: arr.length };
    });
  }, [days]);
}
