import { db } from "./db";
import { kenyaWards } from "./schema";

export async function seedPgliteDb() {
  const wardsCount = await db.select().from(kenyaWards);
  return wardsCount;
}
