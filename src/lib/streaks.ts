import type { DateKey } from "@/db";

/** Compute current and best streaks from a set of YYYY-MM-DD date keys. */
export function computeStreaks(keys: string[]): { current: number; best: number } {
  if (keys.length === 0) return { current: 0, best: 0 };

  const sorted = Array.from(new Set(keys)).sort();
  const set = new Set(sorted);

  // Best streak: walk sorted list, accumulate consecutive runs
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = parseKey(sorted[i - 1]!);
    const curr = parseKey(sorted[i]!);
    if (isNextDay(prev, curr)) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }

  // Current streak: walk back from today
  const today = todayKey();
  let current = 0;
  let cursor: string = today;
  // Allow today to be missing — streak counts from yesterday backwards then
  if (!set.has(today)) cursor = prevDayKey(today);
  while (set.has(cursor)) {
    current += 1;
    cursor = prevDayKey(cursor);
  }

  // Edge case: nothing today or yesterday → current is 0. But if all data
  // is in the future (synthetic), don't reset — just count from latest.
  if (current === 0 && set.size > 0) {
    // For "today-or-yesterday missing" data, fall back to the most recent
    // contiguous run that *ends at* the latest date in the set.
    let fallback = 1;
    let c: string = sorted[sorted.length - 1]!;
    while (true) {
      const p = prevDayKey(c);
      if (set.has(p)) {
        fallback += 1;
        c = p;
      } else break;
    }
    // Only adopt the fallback when the data is purely historical
    if (sorted[sorted.length - 1]! < today) {
      return { current: 0, best: Math.max(best, fallback) };
    }
  }

  return { current, best: Math.max(best, current) };
}

function parseKey(k: string): Date {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

function isNextDay(a: Date, b: Date): boolean {
  const next = new Date(a);
  next.setDate(next.getDate() + 1);
  return (
    next.getFullYear() === b.getFullYear() &&
    next.getMonth() === b.getMonth() &&
    next.getDate() === b.getDate()
  );
}

function todayKey(): DateKey {
  const d = new Date();
  return formatYMD(d);
}

function prevDayKey(k: string): string {
  const d = parseKey(k);
  d.setDate(d.getDate() - 1);
  return formatYMD(d);
}

function formatYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
