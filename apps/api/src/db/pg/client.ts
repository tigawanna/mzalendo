import { neonDrizzle } from "./neon-drizzle";
import { pgDrizzle } from "./pg-drizzle";

interface DrizzleInstanceParams {
  dburl: string;
  is_dev: boolean;
}

export function getDrizzleInstance({ dburl, is_dev }: DrizzleInstanceParams) {
  if (is_dev) {
    return pgDrizzle(dburl);
  }
  return neonDrizzle(dburl);
}

export type DrizzleDB = ReturnType<typeof getDrizzleInstance>;
