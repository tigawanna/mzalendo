import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { pg_uuidv7 } from "@electric-sql/pglite/pg_uuidv7";
import { vector } from "@electric-sql/pglite/vector";
import { PgDialect } from "drizzle-orm/pg-core/dialect";
import { drizzle } from "drizzle-orm/pglite";
import migrations from "./migrations/export.json";
import * as schema from "./schema";

const isDev = import.meta.env?.DEV ?? false;
const dbName = isDev ? "mzalendo-dev" : "mzalendo";

export const pgliteClient = await PGlite.create({
  dataDir: `idb://${dbName}`,
  extensions: { postgis, pg_uuidv7, vector },
});

const _db = drizzle(pgliteClient, { schema, logger: isDev });

const start = performance.now();
try {
  // @ts-expect-error PgDialect.migrate session typing mismatch
  await new PgDialect().migrate(migrations, _db._.session, dbName);
  console.info(`PGlite schema ready in ${Math.round(performance.now() - start)}ms`);
} catch (cause) {
  console.error("PGlite schema migration failed", cause);
  throw cause;
}

export const db = _db;
