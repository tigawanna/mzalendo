import { SearchBox } from "@/components/search/SearchBox";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncer } from "@tanstack/react-pacer";
import { ArrowDownAZ, ArrowUpZA, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

export interface SortOption {
  value: string;
  label: string;
}

export const DEFAULT_SORT_OPTIONS: SortOption[] = [
  { value: "name", label: "Ward" },
  { value: "county", label: "County" },
  { value: "constituency", label: "Constituency" },
  { value: "wardCode", label: "Ward Code" },
];

export const CURSOR_SORT_OPTIONS: SortOption[] = [
  ...DEFAULT_SORT_OPTIONS,
  { value: "distance", label: "Nearest" },
];

interface WardsFiltersProps {
  q: string;
  sortBy: string;
  sortOrder: string;
  sortOptions?: SortOption[];
  onSearchChange: (updates: { q?: string; sortBy?: string; sortOrder?: string }) => void;
}

export function WardsFilters({
  q,
  sortBy,
  sortOrder,
  sortOptions = DEFAULT_SORT_OPTIONS,
  onSearchChange,
}: WardsFiltersProps) {
  const [keyword, setKeyword] = useState(q);

  const debouncer = useDebouncer(
    (search: string) => {
      onSearchChange({ q: search });
    },
    { wait: 1300 },
    (state) => ({ isPending: state.isPending }),
  );

  function handleKeywordChange(value: string) {
    setKeyword(value);
    debouncer.maybeExecute(value);
  }

  function handleSortByChange(value: string) {
    onSearchChange({ sortBy: value });
  }

  function handleSortOrderToggle() {
    onSearchChange({ sortOrder: sortOrder === "asc" ? "desc" : "asc" });
  }

  const sortDirectionLabel = sortOrder === "asc" ? "ascending" : "descending";
  const currentSortLabel =
    sortOptions.find((o) => o.value === sortBy)?.label ?? "Ward";

  return (
    <div className="w-full flex items-center gap-2">
      <div className="flex-1 min-w-0">
        <SearchBox
          keyword={keyword}
          debouncedValue={q}
          setKeyword={handleKeywordChange}
          isDebouncing={debouncer.state.isPending}
        />
      </div>

      <div className="hidden md:flex items-center gap-2">
        <Select value={sortBy} onValueChange={handleSortByChange}>
          <SelectTrigger size="sm">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <SortDirectionButton sortOrder={sortOrder} onToggle={handleSortOrderToggle} />
      </div>

      <div className="md:hidden">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0">
              <SlidersHorizontal className="size-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 space-y-3">
            <p className="text-xs font-medium text-muted-foreground">
              Sort by {currentSortLabel} · {sortDirectionLabel}
            </p>
            <Select value={sortBy} onValueChange={handleSortByChange}>
              <SelectTrigger size="sm" className="w-full">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={handleSortOrderToggle}
            >
              {sortOrder === "asc" ? (
                <ArrowDownAZ className="size-4" />
              ) : (
                <ArrowUpZA className="size-4" />
              )}
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

function SortDirectionButton({ sortOrder, onToggle }: { sortOrder: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border bg-transparent text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
      aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
    >
      {sortOrder === "asc" ? <ArrowDownAZ className="size-4" /> : <ArrowUpZA className="size-4" />}
    </button>
  );
}
