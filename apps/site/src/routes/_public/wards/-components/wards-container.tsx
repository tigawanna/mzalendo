import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { HotkeyHints } from "@/components/hotkey-hints/hotkey-hints";
import { IndeterminateProgress } from "@/components/ui/progress";
import { wardsCursorQueryOptions } from "@/data-access-layer/wards/wards-infinite-query-options";
import { useGeolocation } from "@/hooks/use-geolocation";
import { cn } from "@/lib/utils";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Loader, SearchX } from "lucide-react";
import { WardCard } from "./ward-card";
import { CURSOR_SORT_OPTIONS, WardsFilters } from "./ward-filters";
import { WardsHeader } from "./wards-header";
import { WardsTable } from "./wards-table";

const PAGINATION_HOTKEYS = new Set(["ArrowLeft", "ArrowRight"]);
const paginationHotkeyFilter = (reg: { hotkey: string }) =>
  PAGINATION_HOTKEYS.has(reg.hotkey);

export default function WardsContainer() {
  const wardsSearch = useSearch({ from: "/_public/wards/" });
  const navigate = useNavigate({ from: "/wards/" });

  const isDistanceSort = wardsSearch.sortBy === "distance";
  const geo = useGeolocation({ lazy: !isDistanceSort });

  const hasCoords = geo.latitude !== null && geo.longitude !== null;
  const sortBy = isDistanceSort && hasCoords ? "distance" : "name";

  const { data, isPending, isPlaceholderData } = useQuery(
    wardsCursorQueryOptions({
      cursor: wardsSearch.cursor,
      direction: wardsSearch.direction,
      limit: wardsSearch.perPage,
      sortOrder: isDistanceSort ? "asc" : wardsSearch.sortOrder,
      sortBy,
      q: wardsSearch.q || undefined,
      ...(sortBy === "distance" && geo.latitude !== null && geo.longitude !== null
        ? { lat: geo.latitude, lng: geo.longitude }
        : {}),
    }),
  );

  const hasNext = data?.hasNext ?? false;
  const hasPrev = data?.hasPrev ?? false;

  function goNext() {
    if (data?.hasNext && data.nextCursor) {
      navigate({
        search: { ...wardsSearch, cursor: data.nextCursor, direction: "forward" as const },
      });
    }
  }

  function goPrev() {
    if (data?.hasPrev && data.prevCursor) {
      navigate({
        search: { ...wardsSearch, cursor: data.prevCursor, direction: "backward" as const },
      });
    }
  }

  useHotkey("ArrowRight", goNext, {
    enabled: hasNext && !isPlaceholderData,
    conflictBehavior: "allow",
    meta: { name: "Next page", description: "Navigate to the next page of wards" },
  });
  useHotkey("ArrowLeft", goPrev, {
    enabled: hasPrev && !isPlaceholderData,
    conflictBehavior: "allow",
    meta: { name: "Previous page", description: "Navigate to the previous page of wards" },
  });

  if (isPending) {
    return (
      <PageWrapper>
        <div className="flex flex-col items-center justify-center h-full w-full gap-3 py-20">
          <Loader className="size-6 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <PageWrapper>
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
                  onClick={() =>
                    navigate({
                      search: {
                        ...wardsSearch,
                        q: "",
                        cursor: undefined,
                        direction: "forward",
                      },
                    })
                  }>
                  Clear search
                </Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      </PageWrapper>
    );
  }

  const { items, totalItems } = data;

  if (isDistanceSort && !hasCoords) {
    return (
      <PageWrapper totalItems={totalItems}>
        <div className="flex flex-col items-center justify-center h-full w-full gap-3 py-20">
          {geo.error ? (
            <>
              <p className="text-sm text-muted-foreground">
                Location access denied. Enable location permissions to sort by distance.
              </p>
              <Button variant="outline" size="sm" onClick={geo.requestLocation}>
                Try again
              </Button>
            </>
          ) : (
            <>
              <Loader className="size-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Getting your location...</p>
            </>
          )}
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper totalItems={totalItems} isRefetching={isPlaceholderData}>
      <div className="w-full flex flex-col gap-6">
        <HotkeyHints filter={paginationHotkeyFilter} className="mx-auto hidden md:flex" />
        <div className={cn("hidden md:block", isPlaceholderData && "opacity-60 pointer-events-none")}>
          <WardsTable items={items} />
        </div>

        <div className={cn("flex flex-col gap-4 md:hidden", isPlaceholderData && "opacity-60 pointer-events-none")}>
          {items.map((ward) => (
            <WardCard key={ward.id} ward={ward} />
          ))}
        </div>

        <div className="shrink-0 flex items-center justify-between py-2 px-[5%]">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrev || isPlaceholderData}
            onClick={goPrev}
            className="gap-1.5">
            {isPlaceholderData ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
            Previous
          </Button>

          <p className="text-sm tabular-nums text-muted-foreground">
            {totalItems.toLocaleString()} wards
          </p>

          <Button
            variant="outline"
            size="sm"
            disabled={!hasNext || isPlaceholderData}
            onClick={goNext}
            className="gap-1.5">
            Next
            {isPlaceholderData ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              <ChevronRight className="size-4" />
            )}
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
}

interface PageWrapperProps {
  children: React.ReactNode;
  totalItems?: number;
  isRefetching?: boolean;
}

function PageWrapper({ children, totalItems, isRefetching }: PageWrapperProps) {
  const wardsSearch = useSearch({ from: "/_public/wards/" });
  const navigate = useNavigate({ from: "/wards/" });

  function handleSearchChange(updates: { q?: string; sortBy?: string; sortOrder?: string }) {
    navigate({
      search: {
        ...wardsSearch,
        ...updates,
        cursor: undefined,
        direction: "forward",
      } as typeof wardsSearch,
    });
  }

  return (
    <div className="flex w-full h-full min-h-0 flex-col gap-4">
      {isRefetching && <IndeterminateProgress />}
      <div className="shrink-0 w-full flex flex-col gap-2">
        <div className="hidden md:block">
          <WardsHeader totalItems={totalItems} />
        </div>
        <WardsFilters
          q={wardsSearch.q ?? ""}
          sortBy={wardsSearch.sortBy}
          sortOrder={wardsSearch.sortOrder}
          sortOptions={CURSOR_SORT_OPTIONS}
          onSearchChange={handleSearchChange}
        />
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
    </div>
  );
}
