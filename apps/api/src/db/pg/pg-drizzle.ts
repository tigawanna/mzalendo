import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@api/db/schema/index";

export function pgDrizzle(dburl: string) {
  return drizzle(dburl, {
    logger: true,
    schema,
  });
}
