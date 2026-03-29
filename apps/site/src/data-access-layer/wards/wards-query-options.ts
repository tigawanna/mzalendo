import { honoClient, type PaginatedResponse } from "@/lib/api/client";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { Ward, WardWithDistance, WardsQueryParams } from "@/utils/types/ward";

export type WardsListResponse = PaginatedResponse<Ward>;

export const wardsListQueryOptions = (params?: WardsQueryParams) =>
  queryOptions({
    queryKey: [
      queryKeyPrefixes.wards,
      params?.page ?? 1,
      params?.perPage ?? 20,
      params?.sortBy ?? "ward",
      params?.sortOrder ?? "asc",
      params?.county,
      params?.constituency,
    ] as const,
    queryFn: async () => {
      const response = await (honoClient as Record<string, Record<string, Function>>)[
        "api/wards"
      ].$get({
        query: {
          page: params?.page ?? 1,
          perPage: params?.perPage ?? 20,
          sortBy: params?.sortBy ?? "ward",
          sortOrder: params?.sortOrder ?? "asc",
          ...(params?.county ? { county: params.county } : {}),
          ...(params?.constituency ? { constituency: params.constituency } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      return (await response.json()) as WardsListResponse;
    },
    staleTime: 1000 * 60 * 10,
  });

export const wardsByLocationQueryOptions = (params: {
  lat: number;
  lng: number;
  limit?: number;
  enabled?: boolean;
}) =>
  queryOptions({
    queryKey: [queryKeyPrefixes.wardsByLocation, params.lat, params.lng, params.limit ?? 5] as const,
    queryFn: async () => {
      const response = await (honoClient as Record<string, Record<string, Function>>)[
        "api/wards/by-location"
      ].$get({
        query: {
          lat: params.lat,
          lng: params.lng,
          limit: params.limit ?? 5,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards by location");
      return (await response.json()) as { data: WardWithDistance[] };
    },
    enabled: params.enabled ?? true,
    staleTime: 1000 * 60 * 5,
  });
