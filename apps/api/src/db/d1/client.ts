import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getD1Client(binding: D1Database) {
  return drizzle(binding, { schema });
}

export type D1DrizzleClient = ReturnType<typeof getD1Client>;
