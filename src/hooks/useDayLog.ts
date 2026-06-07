import { useLiveQuery } from "dexie-react-hooks";
import { db, type Day, type DayMode, type ReflectionAnswer } from "@/db";
import { todayKey } from "@/lib/dates";

/**
 * Read/write a single day's log.
 * Returns the day record (or null) plus a couple of mutators that
 * preserve atomicity via a single transaction.
 */
export function useDayLog(dateKey: string = todayKey()) {
  const day = useLiveQuery(() => db.days.get(dateKey), [dateKey]);

  async function ensureDay(mode: DayMode, templateId: string | null = null): Promise<Day> {
    const existing = await db.days.get(dateKey);
    if (existing) return existing;
    const now = Date.now();
    const fresh: Day = {
      date: dateKey,
      mode,
      templateId,
      reflections: [],
      freeformContent: null,
      freeformText: "",
      tags: [],
      highlight: "",
      createdAt: now,
      updatedAt: now,
    };
    await db.days.put(fresh);
    return fresh;
  }

  async function setMode(mode: DayMode, templateId?: string | null) {
    await db.transaction("rw", db.days, async () => {
      const existing = await db.days.get(dateKey);
      if (!existing) {
        const now = Date.now();
        await db.days.put({
          date: dateKey,
          mode,
          templateId: templateId ?? null,
          reflections: [],
          freeformContent: null,
          freeformText: "",
          tags: [],
          highlight: "",
          createdAt: now,
          updatedAt: now,
        });
        return;
      }
      await db.days.update(dateKey, {
        mode,
        templateId: templateId !== undefined ? templateId : existing.templateId,
        updatedAt: Date.now(),
      });
    });
  }

  async function patch(partial: Partial<Day>) {
    await db.transaction("rw", db.days, async () => {
      const existing = await db.days.get(dateKey);
      if (!existing) return;
      await db.days.update(dateKey, { ...partial, updatedAt: Date.now() });
    });
  }

  async function setReflection(answer: ReflectionAnswer) {
    await db.transaction("rw", db.days, async () => {
      const existing = await db.days.get(dateKey);
      if (!existing) return;
      const others = existing.reflections.filter((r) => r.promptId !== answer.promptId);
      const filtered = answer.text.trim() === "" ? others : [...others, answer];
      await db.days.update(dateKey, { reflections: filtered, updatedAt: Date.now() });
    });
  }

  return { day, ensureDay, setMode, patch, setReflection };
}
