import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";

/** Hook: read/write a day's highlight one-liner. */
export function useHighlight(date: string) {
  const highlight = useLiveQuery(
    () => db.days.get(date).then((d) => d?.highlight ?? ""),
    [date],
  );

  async function set(value: string) {
    const existing = await db.days.get(date);
    const now = Date.now();
    if (!existing) {
      await db.days.put({
        date,
        mode: "freeform",
        templateId: null,
        reflections: [],
        freeformContent: null,
        freeformText: "",
        tags: [],
        highlight: value,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      await db.days.update(date, { highlight: value, updatedAt: now });
    }
  }

  return { highlight, set };
}
