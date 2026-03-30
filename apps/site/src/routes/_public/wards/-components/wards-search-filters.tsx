import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowDownAZ, ArrowUpAZ, FilterX, Search, X } from "lucide-react";
import { useWardsFilterOptions } from "../-hooks/use-wards-live-query";

type SortField = "ward" | "county" | "constituency" | "wardCode";
type SortOrder = "asc" | "desc";

interface WardsSearchFiltersProps {
  keyword: string;
  onSearch: (value: string) => void;
  county: string;
  constituency: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  onCountyChange: (value: string) => void;
  onConstituencyChange: (value: string) => void;
  onSortChange: (field: SortField, order: SortOrder) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

const SORT_OPTIONS: { label: string; value: SortField }[] = [
  { label: "Name", value: "ward" },
  { label: "County", value: "county" },
  { label: "Constituency", value: "constituency" },
  { label: "Ward Code", value: "wardCode" },
];

export function WardsSearchFilters({
  keyword,
  onSearch,
  county,
  constituency,
  sortBy,
  sortOrder,
  onCountyChange,
  onConstituencyChange,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
}: WardsSearchFiltersProps) {
  const { counties, constituencies } = useWardsFilterOptions();

  const handleSortToggle = (field: SortField) => {
    if (sortBy === field) {
      onSortChange(field, sortOrder === "asc" ? "desc" : "asc");
    } else {
      onSortChange(field, "asc");
    }
  };

  const filteredConstituencies = county ? constituencies.filter(() => true) : constituencies;

  return (
    <section className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by ward name or code..."
            value={keyword}
            onChange={(e) => onSearch(e.target.value)}
            className="h-12 rounded-xl pl-11 pr-10 text-sm"
          />
          {keyword && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </Button>
          )}
        </div>

        <div className="md:col-span-3">
          <Select
            value={county || "all"}
            onValueChange={(v) => onCountyChange(v === "all" ? "" : v)}
          >
            <SelectTrigger className="h-12 w-full rounded-xl">
              <SelectValue placeholder="All Counties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Counties</SelectItem>
              {counties.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-3">
          <Select
            value={constituency || "all"}
            onValueChange={(v) => onConstituencyChange(v === "all" ? "" : v)}
          >
            <SelectTrigger className="h-12 w-full rounded-xl">
              <SelectValue placeholder="Constituency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Constituencies</SelectItem>
              {filteredConstituencies.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <div className="md:col-span-1">
            <Button variant="outline" className="h-12 w-full rounded-xl" onClick={onClearFilters}>
              <FilterX className="size-4" />
              <span className="md:hidden">Clear</span>
            </Button>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
        {SORT_OPTIONS.map(({ label, value }) => {
          const isActive = sortBy === value;
          const SortIcon = sortOrder === "asc" ? ArrowDownAZ : ArrowUpAZ;
          return (
            <button
              key={value}
              onClick={() => handleSortToggle(value)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border/40 bg-muted/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              {isActive && <SortIcon className="size-3" />}
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
