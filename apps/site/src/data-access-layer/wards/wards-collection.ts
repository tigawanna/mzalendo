import { honoClient } from "@/lib/api/client";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    queryFn: async (ctx) => {
     console.log("ctx", ctx);
      const response = await honoClient.api.wards.$get({
        query: {
          page: "1",
          perPage: "2000",
          sortBy: "ward",
          sortOrder: "asc",
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      const data = await response.json();
      return data.items;
    },
    queryClient,
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
  }),
);
