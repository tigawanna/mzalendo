import { useQuery } from "@tanstack/react-query";
import { wardsListQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { ListPagination } from "@/components/pagination/ReactresponsivePagination";
import { Loader, AlertTriangle, Search } from "lucide-react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useDebouncedValue } from "@/hooks/use-debouncer";
import { useState } from "react";
import type { Ward } from "@/utils/types/ward";

const COLUMNS: { label: string; accessor: keyof Ward }[] = [
  { label: "Ward", accessor: "ward" },
  { label: "Ward Code", accessor: "wardCode" },
  { label: "County", accessor: "county" },
  { label: "Constituency", accessor: "constituency" },
  { label: "Sub-County", accessor: "subCounty" },
];

const PER_PAGE = 20;

export function WardsListView() {
  const search = useSearch({ from: "__root__" });
  const navigate = useNavigate({ from: "/wards/" });
  const globalPage =
    "globalPage" in search ? (search as { globalPage?: number }).globalPage : undefined;
  const currentPage = globalPage ?? 1;

  const [countyFilter, setCountyFilter] = useState("");
  const [constituencyFilter, setConstituencyFilter] = useState("");
  const { debouncedValue: debouncedCounty } = useDebouncedValue(countyFilter, 400);
  const { debouncedValue: debouncedConstituency } = useDebouncedValue(constituencyFilter, 400);

  const { data, isLoading, error } = useQuery(
    wardsListQueryOptions({
      page: currentPage,
      perPage: PER_PAGE,
      sortBy: "ward",
      sortOrder: "asc",
      county: debouncedCounty || undefined,
      constituency: debouncedConstituency || undefined,
    }),
  );

  const handleFilterChange = (setter: (val: string) => void) => (val: string) => {
    setter(val);
    void navigate({ search: { globalPage: 1 } });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <label className="input input-bordered flex w-full items-center gap-2 sm:w-auto sm:min-w-[220px]">
          <Search className="size-4 opacity-50" />
          <input
            type="text"
            placeholder="Filter by county..."
            value={countyFilter}
            onChange={(e) => handleFilterChange(setCountyFilter)(e.target.value)}
            className="grow"
          />
        </label>
        <label className="input input-bordered flex w-full items-center gap-2 sm:w-auto sm:min-w-[220px]">
          <Search className="size-4 opacity-50" />
          <input
            type="text"
            placeholder="Filter by constituency..."
            value={constituencyFilter}
            onChange={(e) => handleFilterChange(setConstituencyFilter)(e.target.value)}
            className="grow"
          />
        </label>
      </div>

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
          <div className="w-full overflow-x-auto rounded-xl border border-base-300">
            <table className="table-zebra table w-full">
              <thead>
                <tr>
                  <th>#</th>
                  {COLUMNS.map((col) => (
                    <th key={col.accessor}>{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.items.map((ward, idx) => (
                  <tr key={ward.id} className="hover">
                    <td className="text-base-content/50">
                      {(currentPage - 1) * PER_PAGE + idx + 1}
                    </td>
                    {COLUMNS.map((col) => (
                      <td key={`${ward.id}-${col.accessor}`}>{ward[col.accessor] ?? "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-base-content/60">
              Showing {(currentPage - 1) * PER_PAGE + 1}–
              {Math.min(currentPage * PER_PAGE, data.totalItems)} of {data.totalItems} wards
            </span>
          </div>
        </>
      )}

      {data && data.items.length === 0 && !isLoading && (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-base-content/50">
          <Search className="size-10" />
          <p>No wards found matching your filters.</p>
        </div>
      )}
      {data && data.totalPages && <ListPagination total_pages={data.totalPages} />}
    </div>
  );
}
