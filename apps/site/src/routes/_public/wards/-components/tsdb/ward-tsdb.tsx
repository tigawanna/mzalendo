import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { wardsCollection, wardsQueryOptions } from "@/data-access-layer/wards/wards-collection";
import { eq, ilike, or, useLiveQuery } from "@tanstack/react-db";
import { useSearch } from "@tanstack/react-router";
import { WardsFilters } from "./ward-filters";
import { useQuery } from "@tanstack/react-query";

export default function WardTsdb() {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });

  const { data } = useLiveQuery(
    (q) =>
      q
        .from({ wards: wardsCollection })
        .where(({ wards }) =>
          or(
            ilike(wards.ward, `%${wardsSearch.q}%`),
            ilike(wards.county, `%${wardsSearch.q}%`),
            ilike(wards.constituency, `%${wardsSearch.q}%`),
            ilike(wards.wardCode, `%${wardsSearch.q}%`),
          ),
        )
        .where(({ wards }) => eq(wards.page, wardsSearch.page))
        .limit(wardsSearch.perPage)
        .orderBy(({ wards }) => wards.ward, wardsSearch.sortOrder),
    [wardsSearch.q, wardsSearch.page, wardsSearch.perPage, wardsSearch.sortOrder],
  );

  const { data: meta } = useQuery(wardsQueryOptions);

  return (
    <div className="w-full h-full flex flex-col gap-4">
      <WardsFilters />
      <ul className="flex flex-wrap gap-4">
        {data.map((ward) => (
          <Card key={ward.id} className="w-full max-w-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-2xl font-bold tracking-tight">{ward.ward}</CardTitle>
              <CardDescription>{ward.wardCode}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-row gap-2">
              <p>{ward.county}</p>
              <p>{ward.constituency}</p>
            </CardContent>
          </Card>
        ))}
      </ul>
    </div>
  );
}
