import { honoClient } from "@/lib/api/client";
import type { WardsCursorParams, WardsCursorResponse } from "@/utils/types/ward";
import { queryOptions } from "@tanstack/react-query";
import { queryKeyPrefixes } from "../query-keys";

const DEFAULT_LIMIT = 50;

export const wardsCursorQueryOptions = (params?: WardsCursorParams) => {
  const limit = params?.limit ?? DEFAULT_LIMIT;
  const sortOrder = params?.sortOrder ?? "asc";
  const sortBy = params?.sortBy ?? "name";
  const direction = params?.direction ?? "forward";

  return queryOptions({
    queryKey: [
      queryKeyPrefixes.wardsPaged,
      {
        cursor: params?.cursor,
        direction,
        limit,
        sortOrder,
        sortBy,
        q: params?.q,
        countyCode: params?.countyCode,
        constituencyCode: params?.constituencyCode,
        lat: params?.lat,
        lng: params?.lng,
      },
    ] as const,
    queryFn: async () => {
      const response = await honoClient.api.wards.paged.$get({
        query: {
          limit: limit.toString(),
          sortOrder,
          sortBy,
          direction,
          ...(params?.cursor ? { cursor: params.cursor } : {}),
          ...(params?.q ? { q: params.q } : {}),
          ...(params?.countyCode !== undefined ? { countyCode: params.countyCode.toString() } : {}),
          ...(params?.constituencyCode !== undefined ? { constituencyCode: params.constituencyCode.toString() } : {}),
          ...(params?.lat !== undefined ? { lat: params.lat.toString() } : {}),
          ...(params?.lng !== undefined ? { lng: params.lng.toString() } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      return (await response.json()) as WardsCursorResponse;
    },
    staleTime: Infinity,
    placeholderData: (prevData) => prevData,
  });
};
