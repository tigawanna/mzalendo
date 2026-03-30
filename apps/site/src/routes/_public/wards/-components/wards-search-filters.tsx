import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDownAZ, ArrowUpAZ, Search, X } from "lucide-react";

type SortField = "ward" | "county" | "constituency";
type SortOrder = "asc" | "desc";

interface WardsSearchFiltersProps {
  keyword: string;
  onSearch: (value: string) => void;
  sortBy: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
}

const SORT_OPTIONS: { label: string; value: SortField }[] = [
  { label: "Name", value: "ward" },
  { label: "County", value: "county" },
  { label: "Constituency", value: "constituency" },
];

export function WardsSearchFilters({
  keyword,
  onSearch,
  sortBy,
  sortOrder,
  onSortChange,
}: WardsSearchFiltersProps) {
  const handleSortToggle = (field: SortField) => {
    if (sortBy === field) {
      onSortChange(field, sortOrder === "asc" ? "desc" : "asc");
    } else {
      onSortChange(field, "asc");
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="relative w-full md:max-w-md">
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
