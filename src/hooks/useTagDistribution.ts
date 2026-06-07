import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";

export interface TagSlice {
  name: string;
  value: number;
}

/** Aggregates all `tags` arrays across days for the pie chart. */
export function useTagDistribution() {
  return useLiveQuery<TagSlice[]>(async () => {
    const days = await db.days.toArray();
    const counts = new Map<string, number>();
    for (const d of days) {
      for (const t of d.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);
}
