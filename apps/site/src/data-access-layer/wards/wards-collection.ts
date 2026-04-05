import { honoClient } from "@/lib/api/client";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import type { Ward } from "@/utils/types/ward";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    syncMode: "on-demand",
    queryFn: async () => {
      const response = await honoClient.api.wards.$get({
        query: {
          page: "1",
          perPage: "50",
          sortOrder: "asc",
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      const data = await response.json();
      return data;
    },
    select: (data) => data.items as Ward[],
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
    queryClient,
  }),
);
