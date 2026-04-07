import { honoClient } from "@/lib/api/client";
import { queryKeyPrefixes } from "@/data-access-layer/query-keys";
import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { UpdateProfileInput } from "@api/routes/user-profiles";

export const userProfileQueryOptions = queryOptions({
  queryKey: [queryKeyPrefixes.userProfile],
  queryFn: async () => {
    const response = await honoClient.api["user-profiles"].$get();
    if (!response.ok) return null;
    const json = await response.json();
    return json.data;
  },
  staleTime: 1000 * 60 * 5,
});

export function useUserProfile() {
  return useSuspenseQuery(userProfileQueryOptions);
}

export function useUpdateUserProfile() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const response = await honoClient.api["user-profiles"].$put({
        json: input,
      });
      if (!response.ok) {
        throw new Error("Failed to update profile");
      }
      const json = await response.json();
      return json.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [queryKeyPrefixes.userProfile] });
    },
  });
}
