import { honoClient } from "@/lib/api/client";
import { queryOptions } from "@tanstack/react-query";

export const wardsSelectQueryOptions = queryOptions({
  queryKey: ["wards-select"],
  queryFn: async () => {
    const response = await honoClient.api.wards.$get({
      query: { page: "1", perPage: "2000", sortOrder: "asc" },
    });
    if (!response.ok) throw new Error("Failed to fetch wards");
    const data = await response.json();
    return data.items;
  },
  staleTime: 1000 * 60 * 30,
});
