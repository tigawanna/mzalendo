import fs from "node:fs/promises";
import { readMigrationFiles } from "drizzle-orm/migrator";
const migrationsFolder = "src/lib/db/migrations";

const outFile = "src/lib/db/migrations/export.json";

await fs.writeFile(
  outFile,
  JSON.stringify(readMigrationFiles({ migrationsFolder }), null, 0),
  { flag: "w" },
);

console.log(`Exported PGlite migrations to ${outFile}`);
