import { honoClient } from "@/lib/api/client";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { WardWithDistance, WardsQueryParams } from "@/utils/types/ward";
import type { PaginatedResponse } from "@/lib/api/client";
import type { Ward } from "@/utils/types/ward";

export type WardsListResponse = PaginatedResponse<Ward>;

const DEFAULT_PER_PAGE = 50;

export const wardsListQueryOptions = (params?: WardsQueryParams) => {
  const page = params?.page ?? 1;
  const perPage = params?.perPage ?? DEFAULT_PER_PAGE;
  const sortOrder = params?.sortOrder ?? "asc";

  return queryOptions({
    queryKey: [
      queryKeyPrefixes.wards,
      { page, perPage, sortOrder, q: params?.q, countyCode: params?.countyCode, constituencyCode: params?.constituencyCode },
    ] as const,
    queryFn: async () => {
      const response = await honoClient.api.wards.$get({
        query: {
          page,
          perPage,
          sortOrder,
          q: params?.q,
          countyCode: params?.countyCode,
          constituencyCode: params?.constituencyCode,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      return (await response.json()) as WardsListResponse;
    },
    staleTime: 1000 * 60 * 10,
  });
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
    queryFn: async () => {
      const response = await honoClient.api.wards["by-location"].$get({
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
