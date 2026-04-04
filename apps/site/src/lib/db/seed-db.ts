import { honoClient } from "@/lib/api/client";
import { count } from "drizzle-orm";
import { db, pgliteClient } from "./db";
import { kenyaCounties } from "./schema";

async function isSeeded(): Promise<boolean> {
  const [row] = await db.select({ total: count() }).from(kenyaCounties);
  return row.total > 0;
}

async function seedCounties() {
  const res = await honoClient.api.dump.counties.$get();
  if (!res.ok) throw new Error("Failed to fetch counties");
  const rows = await res.json();

  await pgliteClient.transaction(async (tx) => {
    for (const r of rows) {
      await tx.query(
        `INSERT INTO kenya_counties (id, code, name, geometry)
         VALUES ($1, $2, $3, ST_SetSRID(ST_GeomFromGeoJSON($4), 4326))
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.countyCode, r.countyName, r.geometry],
      );
    }
  });
}

async function seedConstituencies() {
  const res = await honoClient.api.dump.constituencies.$get();
  if (!res.ok) throw new Error("Failed to fetch constituencies");
  const rows = await res.json();

  await pgliteClient.transaction(async (tx) => {
    for (const r of rows) {
      await tx.query(
        `INSERT INTO kenya_constituencies (id, code, name, county_id, geometry)
         VALUES ($1, $2, $3,
           (SELECT id FROM kenya_counties WHERE code = $4),
           ST_SetSRID(ST_GeomFromGeoJSON($5), 4326))
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.constituencyCode, r.constituencyName, r.countyCode, r.geometry],
      );
    }
  });
}

async function seedWards() {
  const res = await honoClient.api.dump.wards.$get();
  if (!res.ok) throw new Error("Failed to fetch wards");
  const rows = await res.json();

  await pgliteClient.transaction(async (tx) => {
    for (const r of rows) {
      await tx.query(
        `INSERT INTO kenya_wards (id, ward_code, name, constituency_id, geometry)
         VALUES ($1, $2, $3,
           (SELECT id FROM kenya_constituencies WHERE code = $4),
           ST_SetSRID(ST_GeomFromGeoJSON($5), 4326))
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.wardCode, r.wardName, r.constituencyCode, r.geometry],
      );
    }
  });
}

export async function seedPgliteDb() {
  if (await isSeeded()) return;

  const start = performance.now();
  await seedCounties();
  await seedConstituencies();
  await seedWards();
  console.info(`PGlite seeded in ${Math.round(performance.now() - start)}ms`);
}
