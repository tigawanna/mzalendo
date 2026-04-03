import { honoClient } from "@/lib/api/client";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryOptions } from "@tanstack/react-query";

interface WardsMeta {
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

const defaultWardsMeta: WardsMeta = { page: -1, perPage: -1, totalItems: -1, totalPages: -1 };

export const wardsQueryOptions = queryOptions({
  queryKey: ["wards", "meta"],
  queryFn: async (ctx) => {
    const data = (await ctx.client.getQueryData(["wards", "meta"])) as WardsMeta;
    return data ?? defaultWardsMeta;
  },
});

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    syncMode: "on-demand",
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
      ctx.client.setQueryData(["wards", "meta"], {
        page: data.page ?? "yu",
        perPage: data.perPage,
        totalItems: data.totalItems,
        totalPages: data.totalPages,
      });
      return data;
    },
    select: (data) => data.items,
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
    queryClient,
  }),
);
