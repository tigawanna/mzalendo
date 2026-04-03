import { SearchBox } from "@/components/search/SearchBox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncer } from "@tanstack/react-pacer";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowDownAZ, ArrowUpZA } from "lucide-react";
import { useState } from "react";

const SORT_BY_OPTIONS = [
  { value: "ward", label: "Ward" },
  { value: "county", label: "County" },
  { value: "constituency", label: "Constituency" },
  { value: "wardCode", label: "Ward Code" },
] as const;

type SortByValue = (typeof SORT_BY_OPTIONS)[number]["value"];

export function WardsFilters() {
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/list" });
  const [keyword, setKeyword] = useState(wardsSearch.q ?? "");

  const debouncer = useDebouncer(
    (search: string) => {
      navigate({ search: { ...wardsSearch, q: search, page: 1 } });
    },
    { wait: 1300 },
    (state) => ({ isPending: state.isPending }),
  );

  function handleKeywordChange(value: string) {
    setKeyword(value);
    debouncer.maybeExecute(value);
  }

  function handleSortByChange(value: SortByValue) {
    navigate({ search: { ...wardsSearch, sortBy: value, page: 1 } });
  }

  function handleSortOrderToggle() {
    navigate({
      search: {
        ...wardsSearch,
        sortOrder: wardsSearch.sortOrder === "asc" ? "desc" : "asc",
        page: 1,
      },
    });
  }

  return (
    <div className="w-full flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-48">
        <SearchBox
          keyword={keyword}
          debouncedValue={wardsSearch.q ?? ""}
          setKeyword={handleKeywordChange}
          isDebouncing={debouncer.state.isPending}
        />
      </div>
      <div className="flex items-center gap-2">
        <Select value={wardsSearch.sortBy} onValueChange={handleSortByChange}>
          <SelectTrigger size="sm">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_BY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button
          type="button"
          onClick={handleSortOrderToggle}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border bg-transparent text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
          aria-label={`Sort ${wardsSearch.sortOrder === "asc" ? "descending" : "ascending"}`}
        >
          {wardsSearch.sortOrder === "asc" ? (
            <ArrowDownAZ className="size-4" />
          ) : (
            <ArrowUpZA className="size-4" />
          )}
        </button>
      </div>
    </div>
  );
}
