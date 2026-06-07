import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import { lastNKeys } from "@/lib/dates";

export interface EnergyPoint {
  date: string;
  energy: number | null;
  count: number;
}

/** Average energy per day for the last N days, with `null` for days with no entries. */
export function useEnergySeries(days: number) {
  return useLiveQuery<EnergyPoint[]>(async () => {
    const keys = lastNKeys(days);
    const entries = await db.energyEntries.where("date").anyOf(keys).toArray();
    const byDate = new Map<string, number[]>();
    for (const e of entries) {
      const arr = byDate.get(e.date) ?? [];
      arr.push(e.level);
      byDate.set(e.date, arr);
    }
    return keys.map((k) => {
      const arr = byDate.get(k);
      if (!arr || arr.length === 0) return { date: k, energy: null, count: 0 };
      const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
      return { date: k, energy: Math.round(avg * 10) / 10, count: arr.length };
    });
  }, [days]);
}
