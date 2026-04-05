import { honoClient } from "@/lib/api/client";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { WardWithDistance, WardsQueryParams } from "@/utils/types/ward";
import type { PaginatedResponse } from "@/lib/api/client";
import type { Ward } from "@/utils/types/ward";

export type WardsListResponse = PaginatedResponse<Ward>;

export const wardsListQueryOptions = (params?: WardsQueryParams) =>
  queryOptions({
    queryKey: [
      queryKeyPrefixes.wards,
      params?.page ?? 1,
      params?.perPage ?? 20,
      params?.sortOrder ?? "asc",
      params?.q,
    ] as const,
    queryFn: async () => {
      const response = await honoClient.api.wards.$get({
        query: {
          page: String(params?.page ?? 1),
          perPage: String(params?.perPage ?? 20),
          sortOrder: params?.sortOrder ?? "asc",
          ...(params?.q ? { q: params.q } : {}),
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
    queryKey: [
      queryKeyPrefixes.wardsByLocation,
      params.lat,
      params.lng,
      params.limit ?? 5,
    ] as const,
    queryFn: async () => {
      const response = await honoClient.api.wards["by-location"].$get({
        query: {
          lat: String(params.lat),
          lng: String(params.lng),
          limit: String(params.limit ?? 5),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards by location");
      return (await response.json()) as { data: WardWithDistance[] };
    },
    enabled: params.enabled ?? true,
    staleTime: 1000 * 60 * 5,
  });

export const wardNearbyQueryOptions = (wardId: number) =>
  queryOptions({
    queryKey: [queryKeyPrefixes.wardNearby, wardId] as const,
    queryFn: async () => {
      const response = await honoClient.api.wards[":id"].nearby.$get({
        param: { id: String(wardId) },
      });
      if (!response.ok) throw new Error("Failed to fetch ward details");
      return (await response.json()) as { data: WardWithDistance[] };
    },
    staleTime: 1000 * 60 * 10,
  });
