import { postgis } from "@electric-sql/pglite-postgis";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { pg_uuidv7 } from "@electric-sql/pglite/pg_uuidv7";
import { vector } from "@electric-sql/pglite/vector";

export const pgliteClient = new PGlite({
  extensions: { postgis,pg_uuidv7, vector },
});



export const db = drizzle({ client: pgliteClient });
