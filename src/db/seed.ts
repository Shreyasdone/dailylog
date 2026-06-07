import { db } from "./schema";

const SEED_KEY = "seed:v1:defaults-applied";

/** Idempotent first-run seeding: 3 default habits. */
export async function seedDefaults(): Promise<void> {
  const flag = await db.settings.get(SEED_KEY);
  if (flag) return;

  const now = Date.now();
  await db.transaction("rw", db.habits, db.settings, async () => {
    const count = await db.habits.count();
    if (count === 0) {
      await db.habits.bulkAdd([
        { id: 1, name: "Drink water", icon: "Droplet", color: "sky", archived: 0, order: 0, createdAt: now },
        { id: 2, name: "Move body", icon: "Footprints", color: "emerald", archived: 0, order: 1, createdAt: now },
        { id: 3, name: "Read", icon: "BookOpen", color: "amber", archived: 0, order: 2, createdAt: now },
      ]);
    }
    await db.settings.put({ key: SEED_KEY, value: true });
  });
}
