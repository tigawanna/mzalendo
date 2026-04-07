import { honoClient } from "@/lib/api/client";
import { queryKeyPrefixes } from "@/data-access-layer/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InferRequestType } from "hono/client";

type CreateSuggestionInput = InferRequestType<typeof honoClient.api.suggestions.$post>["json"];
type ReviewSuggestionInput = InferRequestType<
  (typeof honoClient.api.suggestions)[":id"]["review"]["$post"]
>["json"];

export function useCreateSuggestion() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateSuggestionInput) => {
      const response = await honoClient.api.suggestions.$post({
        json: input,
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error((err as { error?: string }).error ?? "Failed to create suggestion");
      }
      return response.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.suggestions] });
    },
  });
}

export function useReviewSuggestion(suggestionId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: ReviewSuggestionInput) => {
      const response = await honoClient.api.suggestions[":id"].review.$post({
        param: { id: suggestionId },
        json: input,
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error((err as { error?: string }).error ?? "Failed to review suggestion");
      }
      return response.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.suggestions] });
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.suggestionsPending] });
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.suggestionDetail, suggestionId] });
    },
  });
}
