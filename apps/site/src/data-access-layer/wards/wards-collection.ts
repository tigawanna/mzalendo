import { honoClient } from "@/lib/api/client";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import type { Ward } from "@/utils/types/ward";

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    queryFn: async () => {
      const response = await (honoClient as unknown as Record<string, Record<string, Function>>)[
        "api/wards"
      ].$get({
        query: {
          page: 1,
          perPage: 2000,
          sortBy: "ward",
          sortOrder: "asc",
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      const data = (await response.json()) as { items: Ward[] };
      return data.items;
    },
    queryClient,
    getKey: (item: Ward) => item.id,
    staleTime: 1000 * 60 * 30,
  }),
);
