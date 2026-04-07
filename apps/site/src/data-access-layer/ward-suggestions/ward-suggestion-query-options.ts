import { honoClient } from "@/lib/api/client";
import { queryKeyPrefixes } from "@/data-access-layer/query-keys";
import { queryOptions } from "@tanstack/react-query";
import type { WardSuggestionType, SuggestionStatus } from "@repo/isomorphic/suggestion-types";

interface WardSuggestionListParams {
  page?: number;
  perPage?: number;
  status?: SuggestionStatus;
  suggestionType?: WardSuggestionType;
}

export function wardSuggestionsListQueryOptions(params: WardSuggestionListParams = {}) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.wardSuggestions, params],
    queryFn: async () => {
      const response = await honoClient.api["ward-suggestions"].$get({
        query: {
          page: String(params.page ?? 1),
          perPage: String(params.perPage ?? 20),
          ...(params.status ? { status: params.status } : {}),
          ...(params.suggestionType ? { suggestionType: params.suggestionType } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch ward suggestions");
      return response.json();
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function wardSuggestionDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.wardSuggestionDetail, id],
    queryFn: async () => {
      const response = await honoClient.api["ward-suggestions"][":id"].$get({
        param: { id },
      });
      if (!response.ok) throw new Error("Ward suggestion not found");
      return response.json();
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });
}

export function wardSuggestionsPendingQueryOptions(params: WardSuggestionListParams = {}) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.wardSuggestionsPending, params],
    queryFn: async () => {
      const response = await honoClient.api["ward-suggestions"].pending.$get({
        query: {
          page: String(params.page ?? 1),
          perPage: String(params.perPage ?? 20),
          ...(params.suggestionType ? { suggestionType: params.suggestionType } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch pending ward suggestions");
      return response.json();
    },
    staleTime: 1000 * 60,
  });
}

export function wardSuggestionGeometryQueryOptions(id: string) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.wardSuggestionGeometry, id],
    queryFn: async () => {
      const response = await honoClient.api["ward-suggestions"][":id"].geometry.$get({
        param: { id },
      });
      if (!response.ok) throw new Error("Failed to fetch ward geometry");
      return response.json();
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}
