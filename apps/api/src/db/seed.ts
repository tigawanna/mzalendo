import Database from "better-sqlite3";
import * as dotenv from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import * as schema from "./schema/index";

dotenv.config({ path: resolve(import.meta.dirname, "../../.dev.vars") });

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) throw new Error("DATABASE_URL not set in .dev.vars");

const D1_STATE_DIR = resolve(
  import.meta.dirname,
  "../../.wrangler/state/v3/d1/miniflare-D1DatabaseObject",
);

function findLocalSqlite(): string {
  const files = readdirSync(D1_STATE_DIR).filter((f) => f.endsWith(".sqlite"));
  if (files.length === 0) {
    throw new Error(`No .sqlite in ${D1_STATE_DIR}. Run 'wrangler dev' first.`);
  }
  return resolve(D1_STATE_DIR, files[0]);
}

interface D1County {
  id: number;
  county_code: number;
  county_name: string;
  geometry: string;
}

interface D1Constituency {
  id: number;
  constituency_code: number;
  constituency_name: string;
  county_code: number;
  geometry: string;
}

interface D1Ward {
  id: number;
  ward_code: string;
  ward_name: string;
  constituency_code: number;
  county_code: number;
  geometry: string;
}

async function seed() {
  const sqlitePath = findLocalSqlite();
  console.log(`D1 source: ${sqlitePath}`);

  const sqlite = new Database(sqlitePath, { readonly: true });
  const pg = drizzle(DB_URL!, { schema });

  const counties = sqlite.prepare("SELECT * FROM counties").all() as D1County[];
  const constituencies = sqlite
    .prepare("SELECT * FROM constituencies")
    .all() as D1Constituency[];
  const wards = sqlite.prepare("SELECT * FROM wards").all() as D1Ward[];

  console.log(
    `Source: ${counties.length} counties, ${constituencies.length} constituencies, ${wards.length} wards`,
  );

  console.log("Truncating PG tables...");
  await pg.execute(
    sql`TRUNCATE kenya_mcas, kenya_mps, kenya_governors, kenya_wards, kenya_constituencies, kenya_counties, kenya_parties RESTART IDENTITY CASCADE`,
  );

  console.log("Seeding counties...");
  const countyCodeToId = new Map<number, number>();
  for (const c of counties) {
    const [row] = await pg
      .insert(schema.kenyaCounties)
      .values({
        name: c.county_name,
        code: c.county_code,
        geometry: sql`ST_SetSRID(ST_GeomFromGeoJSON(${c.geometry}), 4326)`,
      })
      .returning({ id: schema.kenyaCounties.id });
    countyCodeToId.set(c.county_code, row.id);
  }
  console.log(`  inserted ${countyCodeToId.size} counties`);

  console.log("Seeding constituencies...");
  const constCodeToId = new Map<number, number>();
  for (const c of constituencies) {
    const countyId = countyCodeToId.get(c.county_code);
    if (!countyId) {
      console.warn(`  SKIP constituency ${c.constituency_name}: no county for code ${c.county_code}`);
      continue;
    }
    const [row] = await pg
      .insert(schema.kenyaConstituencies)
      .values({
        name: c.constituency_name,
        code: c.constituency_code,
        countyId,
        geometry: sql`ST_SetSRID(ST_GeomFromGeoJSON(${c.geometry}), 4326)`,
      })
      .returning({ id: schema.kenyaConstituencies.id });
    constCodeToId.set(c.constituency_code, row.id);
  }
  console.log(`  inserted ${constCodeToId.size} constituencies`);

  console.log("Seeding wards...");
  let wardCount = 0;
  let wardSkipped = 0;
  for (const w of wards) {
    const constituencyId = constCodeToId.get(w.constituency_code);
    if (!constituencyId) {
      wardSkipped++;
      continue;
    }
    await pg.insert(schema.kenyaWards).values({
      wardCode: w.ward_code,
      name: w.ward_name,
      constituencyId,
      subCounty: null,
      geometry: sql`ST_SetSRID(ST_GeomFromGeoJSON(${w.geometry}), 4326)`,
    });
    wardCount++;
  }
  console.log(`  inserted ${wardCount} wards (skipped ${wardSkipped})`);

  sqlite.close();

  console.log("\nSeed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
