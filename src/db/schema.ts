import type { EntityTable } from "dexie";
import Dexie from "dexie";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type DateKey = string; // "YYYY-MM-DD"

export type DayMode = "template" | "freeform" | "both";

export interface MoodEntry {
  id: number;
  date: DateKey;
  level: 1 | 2 | 3 | 4 | 5;
  timestamp: number; // epoch ms
  note?: string;
}

export interface EnergyEntry {
  id: number;
  date: DateKey;
  level: 1 | 2 | 3 | 4 | 5;
  timestamp: number; // epoch ms
  note?: string;
}

export interface Habit {
  id: number;
  name: string;
  icon: string; // lucide icon name
  color: string; // tailwind color token, e.g. "emerald"
  archived: 0 | 1;
  order: number;
  createdAt: number;
}

export interface HabitCheck {
  id: number;
  habitId: number;
  date: DateKey;
  createdAt: number;
}

export interface Intention {
  id: number;
  date: DateKey;
  text: string;
  done: 0 | 1;
  order: number;
}

export type OpenLoopStatus = "open" | "carried" | "done";

export interface OpenLoop {
  id: number;
  date: DateKey;
  text: string;
  status: OpenLoopStatus;
  order: number;
  carriedFromId?: number;
  createdAt: number;
}

export interface ReflectionAnswer {
  promptId: string;
  text: string;
}

export interface Day {
  date: DateKey;
  mode: DayMode;
  templateId: string | null;
  reflections: ReflectionAnswer[];
  freeformContent: unknown | null; // Tiptap JSON
  freeformText: string; // plain-text snippet for search/preview
  tags: string[];
  highlight: string; // "highlight of the day" one-liner
  createdAt: number;
  updatedAt: number;
}

export interface WeeklyReview {
  id: number;
  weekStart: DateKey;
  highlight: string;
  lowlight: string;
  learning: string;
  intention: string;
  createdAt: number;
}

export interface Setting {
  key: string;
  value: unknown;
}

/* ------------------------------------------------------------------ */
/*  Dexie subclass                                                     */
/* ------------------------------------------------------------------ */

class LogBookDB extends Dexie {
  days!: EntityTable<Day, "date">;
  moods!: EntityTable<MoodEntry, "id">;
  energyEntries!: EntityTable<EnergyEntry, "id">;
  habits!: EntityTable<Habit, "id">;
  habitChecks!: EntityTable<HabitCheck, "id">;
  intentions!: EntityTable<Intention, "id">;
  openLoops!: EntityTable<OpenLoop, "id">;
  weeklyReviews!: EntityTable<WeeklyReview, "id">;
  settings!: EntityTable<Setting, "key">;

  constructor() {
    super("DailyLogBook");
    this.version(1).stores({
      days: "date, mode, updatedAt",
      moods: "++id, date, [date+timestamp]",
      habits: "++id, archived, order",
      habitChecks: "++id, [habitId+date], date, habitId",
      intentions: "++id, date, [date+done], order",
      openLoops: "++id, date, [date+status], status, order",
      weeklyReviews: "++id, weekStart",
      settings: "key",
    });
    this.version(2).stores({
      days: "date, mode, updatedAt",
      moods: "++id, date, [date+timestamp]",
      energyEntries: "++id, date, [date+timestamp]",
      habits: "++id, archived, order",
      habitChecks: "++id, [habitId+date], date, habitId",
      intentions: "++id, date, [date+done], order",
      openLoops: "++id, date, [date+status], status, order",
      weeklyReviews: "++id, weekStart",
      settings: "key",
    });
  }
}

export const db = new LogBookDB();
