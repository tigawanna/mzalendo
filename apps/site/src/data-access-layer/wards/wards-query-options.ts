import { pgliteClient } from "@/lib/db/db";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { WardWithDistance } from "@/utils/types/ward";

interface NearbyWardRow {
  id: number;
  wardCode: string;
  ward: string;
  subCounty: string | null;
  constituency: string;
  constituencyCode: number;
  county: string;
  countyCode: number;
  distance: number;
  geojson: string;
}

export const wardsByLocationQueryOptions = (params: {
  lat: number;
  lng: number;
  limit?: number;
  enabled?: boolean;
}) =>
  queryOptions({
    queryKey: [
      queryKeyPrefixes.wardsByLocation,
      params.lat,
      params.lng,
      params.limit ?? 5,
    ] as const,
    queryFn: async (): Promise<{ data: WardWithDistance[] }> => {
      const limit = params.limit ?? 5;
      const result = await pgliteClient.query<NearbyWardRow>(
        `SELECT
           w.id,
           w.ward_code AS "wardCode",
           w.name AS ward,
           w.sub_county AS "subCounty",
           c.name AS constituency,
           c.code AS "constituencyCode",
           co.name AS county,
           co.code AS "countyCode",
           ST_Distance(
             w.geometry::geography,
             ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
           ) AS distance,
           ST_AsGeoJSON(w.geometry) AS geojson
         FROM kenya_wards w
         JOIN kenya_constituencies c ON w.constituency_id = c.id
         JOIN kenya_counties co ON c.county_id = co.id
         ORDER BY w.geometry <-> ST_SetSRID(ST_MakePoint($1, $2), 4326)
         LIMIT $3`,
        [params.lng, params.lat, limit],
      );
      return { data: result.rows };
    },
    enabled: params.enabled ?? true,
    staleTime: 1000 * 60 * 5,
  });

export const wardNearbyQueryOptions = (wardId: number) =>
  queryOptions({
    queryKey: [queryKeyPrefixes.wardNearby, wardId] as const,
    queryFn: async (): Promise<{ data: WardWithDistance[] }> => {
      const result = await pgliteClient.query<NearbyWardRow>(
        `WITH target AS (
           SELECT ST_Centroid(geometry) AS centroid
           FROM kenya_wards
           WHERE id = $1
         )
         SELECT
           w.id,
           w.ward_code AS "wardCode",
           w.name AS ward,
           w.sub_county AS "subCounty",
           c.name AS constituency,
           c.code AS "constituencyCode",
           co.name AS county,
           co.code AS "countyCode",
           ST_Distance(w.geometry::geography, target.centroid::geography) AS distance,
           ST_AsGeoJSON(w.geometry) AS geojson
         FROM kenya_wards w
         JOIN kenya_constituencies c ON w.constituency_id = c.id
         JOIN kenya_counties co ON c.county_id = co.id
         CROSS JOIN target
         ORDER BY w.geometry <-> target.centroid
         LIMIT 6`,
        [wardId],
      );
      return { data: result.rows };
    },
    staleTime: 1000 * 60 * 10,
  });
