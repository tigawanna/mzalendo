import { useQuery } from "@tanstack/react-query";
import { wardsListQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { ListPagination } from "@/components/pagination/ReactresponsivePagination";
import { Loader, AlertTriangle, Search } from "lucide-react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useDebouncedValue } from "@/hooks/use-debouncer";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { WardCard } from "./ward-card";
import { WardsTable } from "./wards-table";
import { WardsHeader } from "./wards-header";
import { WardsSearchFilters } from "./wards-search-filters";

type SortField = "ward" | "county" | "constituency";
type SortOrder = "asc" | "desc";

const PER_PAGE = 20;

export function WardsListView() {
  const search = useSearch({ from: "__root__" });
  const navigate = useNavigate({ from: "/wards/" });
  const globalPage =
    "globalPage" in search ? (search as { globalPage?: number }).globalPage : undefined;
  const currentPage = globalPage ?? 1;

  const [keyword, setKeyword] = useState("");
  const { debouncedValue: debouncedKeyword } = useDebouncedValue(keyword, 400);
  const [sortBy, setSortBy] = useState<SortField>("ward");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const { data, isLoading, error } = useQuery(
    wardsListQueryOptions({
      page: currentPage,
      perPage: PER_PAGE,
      sortBy,
      sortOrder,
      q: debouncedKeyword || undefined,
    }),
  );

  const handleSearch = (value: string) => {
    setKeyword(value);
    void navigate({ search: { globalPage: 1 } });
  };

  const handleSortChange = (field: SortField, order: SortOrder) => {
    setSortBy(field);
    setSortOrder(order);
    void navigate({ search: { globalPage: 1 } });
  };

  return (
    <div className="flex min-w-0 w-full flex-col gap-8">
      <WardsHeader totalItems={data?.totalItems} />

      <WardsSearchFilters
        keyword={keyword}
        onSearch={handleSearch}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
      />

      {isLoading && (
        <div className="flex h-64 items-center justify-center">
          <Loader className="size-8 animate-spin text-primary" />
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertTriangle className="size-4" />
          <span>Failed to load wards. Please try again.</span>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="hidden md:block">
            <WardsTable items={data.items} currentPage={currentPage} perPage={PER_PAGE} />
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {data.items.map((ward) => (
              <WardCard key={ward.id} ward={ward} />
            ))}
          </div>

          <p className="text-center text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground md:text-left md:text-sm">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {(currentPage - 1) * PER_PAGE + 1}-
              {Math.min(currentPage * PER_PAGE, data.totalItems)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {data.totalItems.toLocaleString()}
            </span>{" "}
            wards
          </p>
        </>
      )}

      {data && data.items.length === 0 && !isLoading && (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>
              No wards matched &ldquo;{keyword}&rdquo;. Try a different ward name, county, or
              constituency.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={() => handleSearch("")}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      )}
      {data && data.totalPages ? <ListPagination total_pages={data.totalPages} /> : null}
    </div>
  );
}
