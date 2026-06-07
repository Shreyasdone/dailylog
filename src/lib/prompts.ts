/* ------------------------------------------------------------------ */
/*  Reflection prompt rotation                                         */
/*                                                                     */
/*  The MVP ships a single-prompt field with one rotating question.    */
/*  Multi-prompt templates (e.g. "Deep Reflection") pick from the same */
/*  pool deterministically by date hash.                              */
/* ------------------------------------------------------------------ */

import type { DateKey } from "@/db";

export interface ReflectionPrompt {
  id: string;
  text: string;
}

export const PROMPTS: ReflectionPrompt[] = [
  { id: "what-went-well", text: "What went well today?" },
  { id: "what-could-be-better", text: "What could have gone better?" },
  { id: "what-did-i-learn", text: "What did I learn today?" },
  { id: "what-am-i-grateful-for", text: "What am I grateful for?" },
  { id: "what-drained-me", text: "What drained my energy today?" },
  { id: "what-gave-me-energy", text: "What gave me energy today?" },
  { id: "what-do-i-want-to-let-go", text: "What do I want to let go of?" },
  { id: "what-is-one-small-win", text: "What is one small win from today?" },
  { id: "how-did-i-show-up", text: "How did I show up for the people I care about?" },
  { id: "what-am-i-avoiding", text: "What am I avoiding?" },
  { id: "what-am-i-proud-of", text: "What am I proud of from today?" },
  { id: "what-do-i-want-to-remember", text: "What do I want to remember about today?" },
  { id: "three-good-things", text: "Three good things, big or small." },
  { id: "tomorrow-focus", text: "What is the one thing I want to focus on tomorrow?" },
];

const PROMPT_BY_ID = new Map(PROMPTS.map((p) => [p.id, p]));

export function getPrompt(id: string): ReflectionPrompt | null {
  return PROMPT_BY_ID.get(id) ?? null;
}

/** Deterministic single prompt for a given day. */
export function dailyPrompt(date: DateKey): ReflectionPrompt {
  const seed = hashKey(date);
  return PROMPTS[seed % PROMPTS.length];
}

/** Deterministically pick `count` distinct prompts for a given day. */
export function dailyPrompts(date: DateKey, count: number): ReflectionPrompt[] {
  const start = hashKey(date);
  const picked: ReflectionPrompt[] = [];
  for (let i = 0; i < count && i < PROMPTS.length; i++) {
    picked.push(PROMPTS[(start + i) % PROMPTS.length]);
  }
  return picked;
}

function hashKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
