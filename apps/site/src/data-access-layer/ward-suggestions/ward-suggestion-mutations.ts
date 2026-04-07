import { honoClient } from "@/lib/api/client";
import { queryKeyPrefixes } from "@/data-access-layer/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InferRequestType } from "hono/client";

type CreateWardSuggestionInput = InferRequestType<
  typeof honoClient.api["ward-suggestions"]["$post"]
>["json"];

type ReviewWardSuggestionInput = InferRequestType<
  (typeof honoClient.api)["ward-suggestions"][":id"]["review"]["$post"]
>["json"];

export function useCreateWardSuggestion() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateWardSuggestionInput) => {
      const response = await honoClient.api["ward-suggestions"].$post({
        json: input,
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error((err as { error?: string }).error ?? "Failed to create ward suggestion");
      }
      return response.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.wardSuggestions] });
    },
  });
}

export function useReviewWardSuggestion(suggestionId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: ReviewWardSuggestionInput) => {
      const response = await honoClient.api["ward-suggestions"][":id"].review.$post({
        param: { id: suggestionId },
        json: input,
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error((err as { error?: string }).error ?? "Failed to review ward suggestion");
      }
      return response.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.wardSuggestions] });
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.wardSuggestionsPending] });
      void qc.invalidateQueries({
        queryKey: [queryKeyPrefixes.wardSuggestionDetail, suggestionId],
      });
    },
  });
}
