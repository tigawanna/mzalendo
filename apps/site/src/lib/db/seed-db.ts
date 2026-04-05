import { honoClient } from "@/lib/api/client";
import { count } from "drizzle-orm";
import { db, pgliteClient } from "./db";
import { kenyaCounties, kenyaConstituencies, kenyaWards } from "./schema";

const ORIGIN_SHIFT = 20037508.342789244;

function mercatorToWgs84Coords(coords: number[]): number[] {
  const lng = (coords[0] / ORIGIN_SHIFT) * 180;
  const lat =
    (Math.atan(Math.exp((coords[1] / ORIGIN_SHIFT) * Math.PI)) * 360) / Math.PI - 90;
  return coords.length > 2 ? [lng, lat, ...coords.slice(2)] : [lng, lat];
}

function reprojectGeoJson(raw: string): string {
  const geo = JSON.parse(raw) as {
    type: string;
    coordinates: number[][][][] | number[][][];
  };

  if (geo.type === "MultiPolygon") {
    const coords = geo.coordinates as number[][][][];
    geo.coordinates = coords.map((polygon) =>
      polygon.map((ring) => ring.map(mercatorToWgs84Coords)),
    );
  } else if (geo.type === "Polygon") {
    const coords = geo.coordinates as number[][][];
    geo.coordinates = coords.map((ring) => ring.map(mercatorToWgs84Coords));
  }

  return JSON.stringify(geo);
}

async function seedCounties() {
  const [existing] = await db.select({ total: count() }).from(kenyaCounties);
  if (existing.total > 0) return;

  const res = await honoClient.api.dump.counties.$get();
  if (!res.ok) throw new Error("Failed to fetch counties");
  const rows = await res.json();

  await pgliteClient.transaction(async (tx) => {
    for (const r of rows) {
      await tx.query(
        `INSERT INTO kenya_counties (id, code, name, geometry)
         VALUES ($1, $2, $3, ST_SetSRID(ST_GeomFromGeoJSON($4), 4326))
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.countyCode, r.countyName, reprojectGeoJson(r.geometry)],
      );
    }
  });
}

async function seedConstituencies() {
  const [existing] = await db.select({ total: count() }).from(kenyaConstituencies);
  if (existing.total > 0) return;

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
        [r.id, r.constituencyCode, r.constituencyName, r.countyCode, reprojectGeoJson(r.geometry)],
      );
    }
  });
}

async function seedWards() {
  const [existing] = await db.select({ total: count() }).from(kenyaWards);
  if (existing.total > 0) return;

  const res = await honoClient.api.dump.wards.$get();
  if (!res.ok) throw new Error("Failed to fetch wards");
  const rows = await res.json();

  let inserted = 0;
  for (const r of rows) {
    try {
      await pgliteClient.query(
        `INSERT INTO kenya_wards (id, ward_code, name, constituency_id, geometry)
         VALUES ($1, $2, $3,
           (SELECT id FROM kenya_constituencies WHERE code = $4),
           ST_SetSRID(ST_GeomFromGeoJSON($5), 4326))
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.wardCode, r.wardName, r.constituencyCode, reprojectGeoJson(r.geometry)],
      );
      inserted++;
    } catch (err) {
      console.warn(`Failed to seed ward ${r.id} (${r.wardName}):`, err);
    }
  }
  console.info(`Seeded ${inserted}/${rows.length} wards`);
}

export async function seedPgliteDb() {
  const start = performance.now();
  await seedCounties();
  await seedConstituencies();
  await seedWards();
  console.info(`PGlite seed check done in ${Math.round(performance.now() - start)}ms`);
}
