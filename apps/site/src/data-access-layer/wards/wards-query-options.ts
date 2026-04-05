import { db } from "@/lib/db/db";
import { kenyaConstituencies, kenyaCounties, kenyaWards } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { WardWithDistance } from "@/utils/types/ward";

const wardSelectColumns = {
  id: kenyaWards.id,
  wardCode: kenyaWards.wardCode,
  ward: kenyaWards.name,
  subCounty: kenyaWards.subCounty,
  constituencyCode: kenyaConstituencies.code,
  constituency: kenyaConstituencies.name,
  countyCode: kenyaCounties.code,
  county: kenyaCounties.name,
};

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
      const { lat, lng, limit = 5 } = params;
      const point = sql`ST_SetSRID(ST_Point(${lng}, ${lat}), 4326)`;

      const wards = await db
        .select({
          ...wardSelectColumns,
          distance:
            sql<number>`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`.as(
              "distance",
            ),
          geojson:
            sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
              "geojson",
            ),
        })
        .from(kenyaWards)
        .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
        .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
        .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
        .limit(limit);

      return { data: wards };
    },
    enabled: params.enabled ?? true,
    staleTime: 1000 * 60 * 5,
  });

export const wardNearbyQueryOptions = (wardId: number) =>
  queryOptions({
    queryKey: [queryKeyPrefixes.wardNearby, wardId] as const,
    queryFn: async (): Promise<{ data: WardWithDistance[] }> => {
      const centroid = sql`ST_Centroid(${kenyaWards.geometry})`;

      const [primary] = await db
        .select({
          ...wardSelectColumns,
          distance: sql<number>`0`.as("distance"),
          geojson:
            sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
              "geojson",
            ),
          centroidLat: sql<number>`ST_Y(${centroid})`.as("centroid_lat"),
          centroidLng: sql<number>`ST_X(${centroid})`.as("centroid_lng"),
        })
        .from(kenyaWards)
        .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
        .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
        .where(eq(kenyaWards.id, wardId))
        .limit(1);

      if (!primary) return { data: [] };

      const point = sql`ST_SetSRID(ST_Point(${primary.centroidLng}, ${primary.centroidLat}), 4326)`;

      const neighbors = await db
        .select({
          ...wardSelectColumns,
          distance:
            sql<number>`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`.as(
              "distance",
            ),
          geojson:
            sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
              "geojson",
            ),
        })
        .from(kenyaWards)
        .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
        .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
        .where(sql`${kenyaWards.id} != ${wardId}`)
        .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
        .limit(9);

      return { data: [primary, ...neighbors] };
    },
    staleTime: 1000 * 60 * 10,
  });
