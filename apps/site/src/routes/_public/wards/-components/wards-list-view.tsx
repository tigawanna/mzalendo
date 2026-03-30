import { ListPagination } from "@/components/pagination/ReactresponsivePagination";
import { Loader, Search } from "lucide-react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useDebouncedValue } from "@/hooks/use-debouncer";
import { useState, useCallback } from "react";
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
import { useWardsLiveQuery, useWardsTotalCount } from "../-hooks/use-wards-live-query";

type SortField = "ward" | "county" | "constituency" | "wardCode";
type SortOrder = "asc" | "desc";

const PER_PAGE = 24;

export function WardsListView() {
  const rootSearch = useSearch({ from: "__root__" });
  const wardsSearch = useSearch({ from: "/_public/wards/" });
  const navigate = useNavigate({ from: "/wards/" });

  const globalPage =
    "globalPage" in rootSearch ? (rootSearch as { globalPage?: number }).globalPage : undefined;
  const currentPage = globalPage ?? 1;

  const [keyword, setKeyword] = useState("");
  const { debouncedValue: debouncedKeyword } = useDebouncedValue(keyword, 300);

  const county = wardsSearch.county ?? "";
  const constituency = wardsSearch.constituency ?? "";
  const sortBy = (wardsSearch.sortBy as SortField) ?? "ward";
  const sortOrder = (wardsSearch.sortOrder as SortOrder) ?? "asc";

  const totalCount = useWardsTotalCount();

  const { items, totalItems, totalPages, isLoading } = useWardsLiveQuery({
    search: debouncedKeyword,
    county,
    constituency,
    sortBy,
    sortOrder,
    page: currentPage,
    perPage: PER_PAGE,
  });

  const hasActiveFilters = Boolean(county || constituency || keyword);

  const updateSearch = useCallback(
    (patch: Record<string, unknown>) => {
      void navigate({
        search: (prev: Record<string, unknown>) => ({
          ...prev,
          ...patch,
        }),
      });
    },
    [navigate],
  );

  const handleSearch = (value: string) => {
    setKeyword(value);
    updateSearch({ globalPage: 1 });
  };

  const handleCountyChange = (value: string) => {
    updateSearch({ county: value || undefined, constituency: undefined, globalPage: 1 });
  };

  const handleConstituencyChange = (value: string) => {
    updateSearch({ constituency: value || undefined, globalPage: 1 });
  };

  const handleSortChange = (field: SortField, order: SortOrder) => {
    updateSearch({ sortBy: field, sortOrder: order, globalPage: 1 });
  };

  const handleClearFilters = () => {
    setKeyword("");
    updateSearch({
      county: undefined,
      constituency: undefined,
      sortBy: undefined,
      sortOrder: undefined,
      globalPage: 1,
    });
  };

  return (
    <div className="flex min-w-0 w-full flex-col gap-8">
      <WardsHeader totalItems={totalCount} />

      <WardsSearchFilters
        keyword={keyword}
        onSearch={handleSearch}
        county={county}
        constituency={constituency}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onCountyChange={handleCountyChange}
        onConstituencyChange={handleConstituencyChange}
        onSortChange={handleSortChange}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {isLoading && (
        <div className="flex h-64 items-center justify-center">
          <Loader className="size-8 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="hidden md:block">
            <WardsTable items={items} currentPage={currentPage} perPage={PER_PAGE} />
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {items.map((ward) => (
              <WardCard key={ward.id} ward={ward} />
            ))}
          </div>

          <p className="text-center text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground md:text-left md:text-sm">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {(currentPage - 1) * PER_PAGE + 1}-{Math.min(currentPage * PER_PAGE, totalItems)}
            </span>{" "}
            of <span className="font-semibold text-foreground">{totalItems.toLocaleString()}</span>{" "}
            wards
          </p>
        </>
      )}

      {!isLoading && items.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>
              No wards matched your filters. Try a different search term or clear the filters.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={handleClearFilters}>
              Clear all filters
            </Button>
          </EmptyContent>
        </Empty>
      )}

      {!isLoading && totalPages > 1 && <ListPagination total_pages={totalPages} />}
    </div>
  );
}
