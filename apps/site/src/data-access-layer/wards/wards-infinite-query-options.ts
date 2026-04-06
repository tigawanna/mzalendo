import { honoClient } from "@/lib/api/client";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";
import type { WardsCursorParams, WardsCursorResponse } from "@/utils/types/ward";

const DEFAULT_LIMIT = 50;

export const wardsInfiniteQueryOptions = (params?: WardsCursorParams) => {
  const limit = params?.limit ?? DEFAULT_LIMIT;
  const sortOrder = params?.sortOrder ?? "asc";
  const sortBy = params?.sortBy ?? "name";

  return infiniteQueryOptions({
    queryKey: [
      queryKeyPrefixes.wardsPaged,
      { limit, sortOrder, sortBy, q: params?.q, countyCode: params?.countyCode, constituencyCode: params?.constituencyCode, lat: params?.lat, lng: params?.lng },
    ] as const,
    queryFn: async ({ pageParam }) => {
      const response = await honoClient.api.wards.paged.$get({
        query: {
          limit: limit.toString(),
          sortOrder,
          sortBy,
          q: params?.q,
          countyCode: params?.countyCode?.toString(),
          constituencyCode: params?.constituencyCode?.toString(),
          ...(pageParam ? { cursor: pageParam } : {}),
          ...(params?.lat !== undefined ? { lat: params.lat.toString() } : {}),
          ...(params?.lng !== undefined ? { lng: params.lng.toString() } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      return (await response.json()) as WardsCursorResponse;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: Infinity,
  });
};
