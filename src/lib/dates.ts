import { format, parseISO, subDays, addDays, startOfWeek, isValid } from "date-fns";
import type { DateKey } from "@/db";

/** YYYY-MM-DD for "today" in the user's local timezone. */
export function todayKey(d: Date = new Date()): DateKey {
  return format(d, "yyyy-MM-dd");
}

/** Parse a date key back to a Date at local midnight. */
export function fromKey(key: DateKey): Date {
  const d = parseISO(key);
  return isValid(d) ? d : new Date();
}

export function shiftKey(key: DateKey, days: number): DateKey {
  return format(addDays(fromKey(key), days), "yyyy-MM-dd");
}

export function weekStartKey(d: Date = new Date()): DateKey {
  return format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
}

export function lastNKeys(n: number, from: Date = new Date()): DateKey[] {
  const keys: DateKey[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(format(subDays(from, i), "yyyy-MM-dd"));
  }
  return keys;
}

/** "Mon Jun 6" or "Jun 6, 2024" depending on recency. */
export function prettyDate(key: DateKey): string {
  const d = fromKey(key);
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  return sameYear ? format(d, "EEE MMM d") : format(d, "MMM d, yyyy");
}

export function longDate(key: DateKey): string {
  return format(fromKey(key), "EEEE, MMMM d, yyyy");
}

export function sameMonthDay(a: DateKey, b: DateKey): boolean {
  const da = fromKey(a);
  const db_ = fromKey(b);
  return da.getMonth() === db_.getMonth() && da.getDate() === db_.getDate();
}
