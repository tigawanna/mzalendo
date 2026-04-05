import { sql } from "drizzle-orm";
import { kenyaWards } from "../../../../apps/api/src/db/schema/wards.js";
import type { WardFeature, WardFeatureCollection } from "../extract/types.js";
import type { SeedDb } from "./helpers.js";
import { batchInsert, readGeoJSON, toMultiPolygonGeoJSON } from "./helpers.js";

const BATCH_SIZE = 50;

function deduplicateAndFilter(
  features: WardFeature[],
  constituencyCodeToId: Map<number, number>,
): { valid: WardFeature[]; skippedMissing: number; skippedDuplicate: number } {
  const seen = new Set<string>();
  const valid: WardFeature[] = [];
  let skippedMissing = 0;
  let skippedDuplicate = 0;

  for (const f of features) {
    const { ward_code, constituency_code } = f.properties;
    if (!ward_code || !constituencyCodeToId.has(constituency_code)) {
      skippedMissing++;
      continue;
    }
    if (seen.has(ward_code)) {
      skippedDuplicate++;
      continue;
    }
    seen.add(ward_code);
    valid.push(f);
  }

  return { valid, skippedMissing, skippedDuplicate };
}

export async function seedWards(
  db: SeedDb,
  constituencyCodeToId: Map<number, number>,
): Promise<number> {
  const geojson = readGeoJSON<WardFeatureCollection>("wards/wards.geojson");

  const { valid, skippedMissing, skippedDuplicate } = deduplicateAndFilter(
    geojson.features,
    constituencyCodeToId,
  );

  if (skippedMissing > 0) {
    console.log(`  Skipped ${skippedMissing} wards with missing required fields`);
  }
  if (skippedDuplicate > 0) {
    console.log(`  Skipped ${skippedDuplicate} duplicate ward codes`);
  }

  return batchInsert(valid, BATCH_SIZE, async (batch) => {
    const values = batch.map((f) => ({
      wardCode: f.properties.ward_code,
      name: f.properties.ward_name,
      constituencyId: constituencyCodeToId.get(f.properties.constituency_code)!,
      geometry: sql`ST_Transform(ST_SetSRID(ST_GeomFromGeoJSON(${toMultiPolygonGeoJSON(f.geometry)}), 3857), 4326)`,
    }));
    await db.insert(kenyaWards).values(values);
  });
}
