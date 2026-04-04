import { honoClient } from "@/lib/api/client";
import type { Ward } from "@/utils/types/ward";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    syncMode: "on-demand",
    queryFn: async (): Promise<Ward[]> => {
      const response = await honoClient.api.dump.wards.$get();
      if (!response.ok) throw new Error("Failed to fetch wards");
      const rows = await response.json();
      return rows.map((r) => ({
        id: r.id,
        wardCode: r.wardCode,
        ward: r.wardName,
        county: r.countyName,
        countyCode: r.countyCode,
        subCounty: null,
        constituency: r.constituencyName,
        constituencyCode: r.constituencyCode,
      }));
    },
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
    queryClient,
  }),
);
