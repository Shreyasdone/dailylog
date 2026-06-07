import { useLiveQuery } from "dexie-react-hooks";
import { db, type OpenLoop } from "@/db";

/**
 * Returns open loops that are marked 'carried' with a carriedFromId pointing
 * to a loop from a strictly earlier day, ready to be re-promoted on `date`.
 */
export function useCarriedLoops(date: string) {
  return useLiveQuery<OpenLoop[]>(async () => {
    const carried = await db.openLoops.where("status").equals("carried").toArray();
    return carried.filter((l) => l.date < date);
  }, [date]);
}
