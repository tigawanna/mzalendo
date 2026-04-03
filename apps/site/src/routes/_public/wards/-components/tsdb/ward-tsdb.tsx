import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
import { count, ilike, or, Query } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Loader, SearchX } from "lucide-react";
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

  const { data, isLoading } = useLiveQuery(
    (q) =>
      q
        .from({ w: filteredWardsQuery })
        .orderBy(({ w }) => w[wardsSearch.sortBy], wardsSearch.sortOrder)
        .limit(wardsSearch.perPage)
        .offset(offset),
    [
      wardsSearch.q,
      wardsSearch.sortBy,
      wardsSearch.sortOrder,
      wardsSearch.page,
      wardsSearch.perPage,
    ],
  );

  const { data: countData } = useLiveQuery(
    (q) => q.from({ w: filteredWardsQuery }).select(({ w }) => ({ total: count(w.id) })),
    [wardsSearch.q],
  );

  const totalItems = countData?.[0]?.total ?? 0;
  const totalPages = Math.ceil(totalItems / wardsSearch.perPage);
  // const currentPage = Math.min(wardsSearch.page, Math.max(totalPages, 1));
  if (isLoading) {
    return (
      <PageWrapper totalPages={totalPages}>
        <div className="flex flex- min-h-[70vh] overflow-hidden items-center justify-center h-full w-full">
          <Loader className="size-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }
  if (data.length === 0) {
    return (
      <PageWrapper totalPages={totalPages}>
        <div className="flex flex-col items-center justify-center h-full w-full">
          <Empty className="my-8 bg-base-200 rounded-2xl max-w-[60%] max-h-[40%]">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No wards found</EmptyTitle>
              <EmptyDescription>
                {wardsSearch.q
                  ? `Nothing matched "${wardsSearch.q}". Try broadening your search or adjusting the sort.`
                  : "No wards match the current filters."}
              </EmptyDescription>
            </EmptyHeader>
            {wardsSearch.q && (
              <EmptyContent className="flex-row justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate({ search: { ...wardsSearch, q: "", page: 1 } })}>
                  Clear search
                </Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      </PageWrapper>
    );
  }
  return (
    <PageWrapper totalPages={totalPages}>
      <div className="w-full flex flex-col gap-4">
        <div className="text-sm text-muted-foreground">
          {totalItems} ward{totalItems !== 1 ? "s" : ""} found
        </div>
        <>
          <div className="hidden md:block rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Constituency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((ward, idx) => (
                  <TableRow key={ward.id}>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {offset + idx + 1}
                    </TableCell>
                    <TableCell className="font-medium">{ward.ward}</TableCell>
                    <TableCell className="text-muted-foreground">{ward.wardCode}</TableCell>
                    <TableCell>{ward.county}</TableCell>
                    <TableCell>{ward.constituency}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ul className="flex flex-wrap gap-4 justify-center md:hidden">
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
        </>
      </div>
    </PageWrapper>
  );
}

function PageWrapper({ children, totalPages }: { children: React.ReactNode; totalPages?: number }) {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/list" });
  return (
    <div className="flex w-full h-full min-h-0 flex-col gap-4">
      <div className="shrink-0 w-full sticky top-0 z-50">
        <WardsFilters />
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
      {totalPages != null && totalPages > 1 && (
        <div className="shrink-0 flex min-w-0 w-full items-center justify-center max-w-[70%] mx-auto py-2">
          <ResponsivePagination
            current={wardsSearch.page}
            total={totalPages}
            onPageChange={(page) => navigate({ search: { ...wardsSearch, page } })}
          />
        </div>
      )}
    </div>
  );
}
