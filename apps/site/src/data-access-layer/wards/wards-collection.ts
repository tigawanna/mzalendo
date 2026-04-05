import { db } from "@/lib/db/db";
import { kenyaConstituencies, kenyaCounties, kenyaWards } from "@/lib/db/schema";
import { queryClient } from "@/lib/tanstack/query/queryclient";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { eq } from "drizzle-orm";

export const wardsCollection = createCollection(
  queryCollectionOptions({
    id: "wards",
    queryKey: ["wards"],
    syncMode: "on-demand",
    queryFn: async () => {
      const rows = await db
        .select({
          id: kenyaWards.id,
          wardCode: kenyaWards.wardCode,
          ward: kenyaWards.name,
          constituency: kenyaConstituencies.name,
          constituencyCode: kenyaConstituencies.code,
          county: kenyaCounties.name,
          countyCode: kenyaCounties.code,
        })
        .from(kenyaWards)
        .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
        .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id));
      return rows;
    },
    getKey: (item) => item.id,
    staleTime: 1000 * 60 * 30,
    queryClient,
  }),
);
