import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
import { count, ilike, or, Query } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import ResponsivePagination from "react-responsive-pagination";
import { WardsFilters } from "./ward-filters";

export default function WardTsdb() {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/list" });

  const searchPattern = `%${wardsSearch.q}%`;
  const offset = (wardsSearch.page - 1) * wardsSearch.perPage;

  const filteredWardsQuery = new Query()
    .from({ wards: wardsCollection })
    .where(({ wards }) =>
      or(
        ilike(wards.ward, searchPattern),
        ilike(wards.county, searchPattern),
        ilike(wards.constituency, searchPattern),
        ilike(wards.wardCode, searchPattern),
      ),
    )
    .orderBy(({ wards }) => wards[wardsSearch.sortBy], wardsSearch.sortOrder);

  const { data } = useLiveQuery(
    (q) =>
      q
        .from({ w: filteredWardsQuery })
        .orderBy(({ w }) => w[wardsSearch.sortBy], wardsSearch.sortOrder)
        .limit(wardsSearch.perPage)
        .offset(offset),
    [wardsSearch.q, wardsSearch.sortBy, wardsSearch.sortOrder, wardsSearch.page, wardsSearch.perPage],
  );

  const { data: countData } = useLiveQuery(
    (q) =>
      q
        .from({ w: filteredWardsQuery })
        .select(({ w }) => ({ total: count(w.id) })),
    [wardsSearch.q],
  );

  const totalItems = countData?.[0]?.total ?? 0;
  const totalPages = Math.ceil(totalItems / wardsSearch.perPage);
  const currentPage = Math.min(wardsSearch.page, Math.max(totalPages, 1));

  function handlePageChange(page: number) {
    navigate({ search: { ...wardsSearch, page } });
  }

  return (
    <div className="w-full h-full flex flex-col -center gap-4">
      <WardsFilters />
      <div className="text-sm text-muted-foreground">
        {totalItems} ward{totalItems !== 1 ? "s" : ""} found
      </div>
      {data.length === 0 ? (
        <Empty className="my-12 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No wards found</EmptyTitle>
            <EmptyDescription>
              {wardsSearch.q
                ? `No results matching "${wardsSearch.q}". Try a different search term.`
                : "No wards available with the current filters."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-wrap gap-4 justify-center">
          {data.map((ward) => (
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
      )}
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
