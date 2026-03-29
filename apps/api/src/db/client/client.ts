import { neonDrizzle } from "./neon-drizzle";
import { pgDrizzle } from "./pg-drizzle";

type DrizzleInstance = {
  dburl: string;
  is_dev: boolean;
};
export function getDrizzleInstance({ dburl, is_dev }: DrizzleInstance) {
  if (is_dev) {
    return pgDrizzle(dburl);
  }
  return neonDrizzle(dburl);
}
