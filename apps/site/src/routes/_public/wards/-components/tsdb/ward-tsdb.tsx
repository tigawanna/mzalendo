import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
import { useLiveQuery,eq } from "@tanstack/react-db";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { WardsFilters } from "./ward-filters";

export default function WardTsdb() {
  const rootSearch = useSearch({ from: "__root__" });
  const wardsSearch = useSearch({ from: "/_public/wards/list" });

  const { data } = useLiveQuery((q) => q.from({ wards:wardsCollection })
  .where(({ wards }) => eq(wards.page, wardsSearch.page))
  .limit(wardsSearch.perPage)
  .orderBy(({ wards }) => wards.ward,wardsSearch.sortOrder)
);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <WardsFilters />
      <ul className="flex flex-wrap gap-4">
        {data.map((ward) => (
          <Card key={ward.id} className="w-full max-w-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-2xl font-bold tracking-tight">{ward.ward}</CardTitle>
              <CardDescription>{ward.wardCode}</CardDescription>
            </CardHeader>
            <CardContent>
              <p>{ward.county}</p>
              <p>{ward.constituency}</p>
            </CardContent>
          </Card>
        ))}
      </ul>
    </div>
  );
}
