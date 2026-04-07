import { honoClient } from "@/lib/api/client";
import { queryKeyPrefixes } from "@/data-access-layer/query-keys";
import { queryOptions } from "@tanstack/react-query";
import type { SuggestionStatus, SuggestionType, TargetType } from "@repo/isomorphic/suggestion-types";

interface SuggestionListParams {
  page?: number;
  perPage?: number;
  status?: SuggestionStatus;
  suggestionType?: SuggestionType;
  targetType?: TargetType;
}

export function suggestionsListQueryOptions(params: SuggestionListParams = {}) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.suggestions, params],
    queryFn: async () => {
      const response = await honoClient.api.suggestions.$get({
        query: {
          page: String(params.page ?? 1),
          perPage: String(params.perPage ?? 20),
          ...(params.status ? { status: params.status } : {}),
          ...(params.suggestionType ? { suggestionType: params.suggestionType } : {}),
          ...(params.targetType ? { targetType: params.targetType } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch suggestions");
      return response.json();
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function suggestionDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.suggestionDetail, id],
    queryFn: async () => {
      const response = await honoClient.api.suggestions[":id"].$get({
        param: { id },
      });
      if (!response.ok) throw new Error("Suggestion not found");
      const json = await response.json();
      return json.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });
}

export function suggestionsPendingQueryOptions(params: SuggestionListParams = {}) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.suggestionsPending, params],
    queryFn: async () => {
      const response = await honoClient.api.suggestions.pending.$get({
        query: {
          page: String(params.page ?? 1),
          perPage: String(params.perPage ?? 20),
          ...(params.suggestionType ? { suggestionType: params.suggestionType } : {}),
          ...(params.targetType ? { targetType: params.targetType } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch pending suggestions");
      return response.json();
    },
    staleTime: 1000 * 60,
  });
}

export function suggestionGeometryQueryOptions(id: string) {
  return queryOptions({
    queryKey: [queryKeyPrefixes.suggestionGeometry, id],
    queryFn: async () => {
      const response = await honoClient.api.suggestions[":id"].geometry.$get({
        param: { id },
      });
      if (!response.ok) throw new Error("Failed to fetch geometry");
      const json = await response.json();
      return json.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}
