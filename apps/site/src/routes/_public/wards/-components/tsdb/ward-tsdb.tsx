import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
import { ilike, or, useLiveQuery } from "@tanstack/react-db";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { WardsFilters } from "./ward-filters";
import ResponsivePagination from "react-responsive-pagination";
import { useMemo } from "react";

export default function WardTsdb() {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/list" });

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
        .orderBy(({ wards }) => wards.ward, wardsSearch.sortOrder),
    [wardsSearch.q, wardsSearch.sortOrder],
  );

  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / wardsSearch.perPage);
  const currentPage = Math.min(wardsSearch.page, Math.max(totalPages, 1));

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * wardsSearch.perPage;
    return data.slice(start, start + wardsSearch.perPage);
  }, [data, currentPage, wardsSearch.perPage]);

  function handlePageChange(page: number) {
    navigate({ search: { ...wardsSearch, page } });
  }

  return (
    <div className="w-full h-full flex flex-col -center gap-4">
      <WardsFilters />
      <div className="text-sm text-muted-foreground">
        {totalItems} ward{totalItems !== 1 ? "s" : ""} found
      </div>
      <ul className="flex flex-wrap gap-4 justify-center">
        {paginatedItems.map((ward) => (
          <Card key={ward.id} className="w-full max-w-sm grow">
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
      {totalPages > 1 && (
        <div className="flex min-w-0 w-full items-center justify-center overflow-hidden max-w-[70%] mx-auto">
          <ResponsivePagination
            current={currentPage}
            total={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}
