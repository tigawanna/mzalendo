import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { wardsInfiniteQueryOptions } from "@/data-access-layer/wards/wards-infinite-query-options";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Loader, SearchX } from "lucide-react";
import { useState } from "react";
import { WardCard } from "./ward-card";
import { WardsFilters } from "./ward-filters";
import { WardsHeader } from "./wards-header";
import { WardsTable } from "./wards-table";

export default function WardsContainer() {
  const wardsSearch = useSearch({ from: "/_public/wards/" });
  const navigate = useNavigate({ from: "/wards/" });
  const [pageIndex, setPageIndex] = useState(0);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSuspenseInfiniteQuery(
      wardsInfiniteQueryOptions({
        limit: wardsSearch.perPage,
        sortOrder: wardsSearch.sortOrder,
        q: wardsSearch.q || undefined,
      }),
    );

  const currentPage = data.pages[pageIndex];
  const items = currentPage?.items ?? [];
  const totalItems = data.pages[0]?.totalItems ?? 0;
  const totalPages = Math.ceil(totalItems / wardsSearch.perPage);
  const currentPageNumber = pageIndex + 1;
  const hasPrev = pageIndex > 0;
  const hasNext = pageIndex < data.pages.length - 1 || hasNextPage;

  async function goNext() {
    if (pageIndex < data.pages.length - 1) {
      setPageIndex((p) => p + 1);
    } else if (hasNextPage) {
      await fetchNextPage();
      setPageIndex((p) => p + 1);
    }
  }

  function goPrev() {
    if (pageIndex > 0) {
      setPageIndex((p) => p - 1);
    }
  }

  if (items.length === 0 && !isFetchingNextPage) {
    return (
      <PageWrapper totalItems={totalItems}>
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
    <PageWrapper totalItems={totalItems}>
      <div className="w-full flex flex-col gap-6">
        <div className="hidden md:block">
          <WardsTable items={items} currentPage={currentPageNumber} perPage={wardsSearch.perPage} />
        </div>

        <div className="flex flex-col gap-4 md:hidden">
          {items.map((ward) => (
            <WardCard key={ward.id} ward={ward} />
          ))}
        </div>

        <div className="shrink-0 flex items-center justify-between py-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrev}
            onClick={goPrev}
            className="gap-1.5"
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1.5 text-sm tabular-nums text-muted-foreground">
            {isFetchingNextPage ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              <>
                <span className="font-semibold text-foreground">{currentPageNumber}</span>
                <span>/</span>
                <span>{totalPages}</span>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={!hasNext || isFetchingNextPage}
            onClick={goNext}
            className="gap-1.5"
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
}

interface PageWrapperProps {
  children: React.ReactNode;
  totalItems?: number;
}

function PageWrapper({ children, totalItems }: PageWrapperProps) {
  return (
    <div className="flex w-full h-full min-h-0 flex-col gap-4">
      <div className="shrink-0 w-full flex flex-col gap-2">
        <div className="hidden md:block">
          <WardsHeader totalItems={totalItems} />
        </div>
        <WardsFilters />
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
    </div>
  );
}
