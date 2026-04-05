import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { runSeed } from "./seed/run.js";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to packages/data/.env");
}

const db = drizzle(DATABASE_URL);

async function verifyCounts(
  db: ReturnType<typeof drizzle>,
): Promise<boolean> {
  const tables = [
    "kenya_counties",
    "kenya_constituencies",
    "kenya_wards",
    "kenya_parties",
    "kenya_governors",
    "kenya_mps",
    "kenya_mcas",
  ] as const;

  console.log("\n--- Row counts ---");
  let totalRows = 0;
  let allGeo = true;

  for (const table of tables) {
    const result = await db.execute(
      sql.raw(`SELECT count(*)::int AS count FROM ${table}`),
    );
    const n = (result.rows[0] as { count: number }).count;
    totalRows += n;
    console.log(`  ${table}: ${n}`);
  }

  const geoTables = [
    "kenya_counties",
    "kenya_constituencies",
    "kenya_wards",
  ] as const;

  for (const table of geoTables) {
    const result = await db.execute(
      sql.raw(
        `SELECT count(*)::int AS empty FROM ${table} WHERE geometry IS NULL`,
      ),
    );
    const empty = (result.rows[0] as { empty: number }).empty;
    if (empty > 0) {
      console.log(`  WARNING: ${table} has ${empty} rows with NULL geometry`);
      allGeo = false;
    }
  }

  console.log(`  Total rows: ${totalRows}`);
  if (allGeo) {
    console.log("  All geometry columns populated.");
  }

  return totalRows > 0;
}

async function main() {
  console.log("Truncating tables...");
  await db.execute(
    sql`TRUNCATE kenya_mcas, kenya_mps, kenya_governors, kenya_wards, kenya_constituencies, kenya_counties, kenya_parties RESTART IDENTITY CASCADE`,
  );

  await runSeed(db);
  await verifyCounts(db);
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
