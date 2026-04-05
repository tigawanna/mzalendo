import { sql } from "drizzle-orm";
import { kenyaConstituencies } from "../../../../apps/api/src/db/schema/constituencies.js";
import type { ConstituencyFeatureCollection } from "../extract/types.js";
import type { SeedDb } from "./helpers.js";
import { readGeoJSON, toMultiPolygonGeoJSON } from "./helpers.js";

export async function seedConstituencies(
  db: SeedDb,
  countyCodeToId: Map<number, number>,
): Promise<Map<number, number>> {
  const geojson = readGeoJSON<ConstituencyFeatureCollection>(
    "constituencies/constituencies.geojson",
  );

  const validFeatures = geojson.features.filter((f) =>
    countyCodeToId.has(f.properties.county_code),
  );
  const skipped = geojson.features.length - validFeatures.length;

  if (skipped > 0) {
    console.log(`  Skipped ${skipped} constituencies with missing county`);
  }

  const values = validFeatures.map((f) => ({
    name: f.properties.constituency_name,
    code: f.properties.constituency_code,
    countyId: countyCodeToId.get(f.properties.county_code)!,
    geometry: sql`ST_SetSRID(ST_GeomFromGeoJSON(${toMultiPolygonGeoJSON(f.geometry)}), 4326)`,
  }));

  const results = await db.insert(kenyaConstituencies).values(values).returning({
    id: kenyaConstituencies.id,
    code: kenyaConstituencies.code,
  });

  const constituencyCodeToId = new Map<number, number>();
  for (const row of results) {
    constituencyCodeToId.set(row.code, row.id);
  }

  return constituencyCodeToId;
}
