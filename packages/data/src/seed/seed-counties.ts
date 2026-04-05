import { sql } from "drizzle-orm";
import { kenyaCounties } from "../../../../apps/api/src/db/schema/counties.js";
import type { CountyFeatureCollection } from "../extract/types.js";
import type { SeedDb } from "./helpers.js";
import { readGeoJSON, toMultiPolygonGeoJSON } from "./helpers.js";

export async function seedCounties(db: SeedDb): Promise<Map<number, number>> {
  const geojson = readGeoJSON<CountyFeatureCollection>("counties/counties.geojson");

  const values = geojson.features.map((f) => ({
    name: f.properties.county_name,
    code: f.properties.county_code,
    geometry: sql`ST_SetSRID(ST_GeomFromGeoJSON(${toMultiPolygonGeoJSON(f.geometry)}), 4326)`,
  }));

  const results = await db
    .insert(kenyaCounties)
    .values(values)
    .returning({ id: kenyaCounties.id, code: kenyaCounties.code });

  const countyCodeToId = new Map<number, number>();
  for (const row of results) {
    countyCodeToId.set(row.code, row.id);
  }

  return countyCodeToId;
}
