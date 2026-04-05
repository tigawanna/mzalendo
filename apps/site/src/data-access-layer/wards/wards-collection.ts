import { honoClient } from "@/lib/api/client";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection, parseOrderByExpression, parseWhereExpression } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryOptions } from "@tanstack/react-query";

export const wardsMetaQueryOptions = queryOptions({
  queryKey: ["wards", "meta"],
  queryFn: async () => {
    return {
      totalItems: 0,
    };
  },
});

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    syncMode: "on-demand",
    queryFn: async (ctx) => {
      const opts = ctx.meta?.loadSubsetOptions;
      const limit = opts?.limit ?? 50;

      const orderBy = parseOrderByExpression(opts?.orderBy);
      const where = parseWhereExpression<Record<string, unknown>>(opts?.where, {
        handlers: {
          eq: (field, value) => ({ [field[0]]: value }),
          ilike: (field, value) => ({
            q: typeof value === "string" ? value.replace(/^%|%$/g, "") : "",
          }),
          or: (...args) => Object.assign({}, ...args),
          and: (...args) => Object.assign({}, ...args),
        },
      });


      const firstOrder = orderBy[0];
      const orderByObject = {
        field: firstOrder?.field[0],
        direction: firstOrder?.direction,
      };

      const page = Number(where?.page) || 1;
      const q = typeof where?.q === "string" ? where.q : undefined;
      const perPage = Math.min(limit, 100);

      const response = await honoClient.api.wards.$get({
        query: {
          page,
          perPage,
          sortOrder: orderByObject.direction ?? "asc",
          ...(q ? { q } : {}),
        },
      });
      if (!response.ok) throw new Error("Failed to fetch wards");
      const data = await response.json();
      ctx.client.setQueryData(wardsMetaQueryOptions.queryKey, {
        totalItems: data.totalItems,
      });
      return data;
    },
    select: (data) => data.items,
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
    queryClient,
  }),
);
