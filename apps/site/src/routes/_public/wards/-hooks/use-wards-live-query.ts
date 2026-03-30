import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
import { useLiveQuery } from "@tanstack/react-db";
import { eq, ilike, or, and } from "@tanstack/db";
import { useMemo } from "react";

interface UseWardsLiveQueryParams {
  search: string;
  county: string;
  constituency: string;
  sortBy: "ward" | "county" | "constituency" | "wardCode";
  sortOrder: "asc" | "desc";
  page: number;
  perPage: number;
}

export function useWardsLiveQuery({
  search,
  county,
  constituency,
  sortBy,
  sortOrder,
  page,
  perPage,
}: UseWardsLiveQueryParams) {
  const query = useLiveQuery(
    (q) =>
      q
        .from({ w: wardsCollection })
        .where(({ w }) => {
          const searchCond = search
            ? or(
                ilike(w.ward, `%${search}%`),
                ilike(w.county, `%${search}%`),
                ilike(w.constituency, `%${search}%`),
                ilike(w.wardCode, `%${search}%`),
              )
            : undefined;

          const countyCond = county ? eq(w.county, county) : undefined;
          const constCond = constituency ? eq(w.constituency, constituency) : undefined;

          const active = [searchCond, countyCond, constCond].filter(
            (c): c is NonNullable<typeof c> => c != null,
          );

          if (active.length === 0) return eq(w.id, w.id);
          if (active.length === 1) return active[0];
          if (active.length === 2) return and(active[0], active[1]);
          return and(active[0], active[1], active[2]);
        })
        .orderBy(({ w }) => w[sortBy], sortOrder)
        .select(({ w }) => w),
    [search, county, constituency, sortBy, sortOrder],
  );

  const items = query.data ?? [];
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const safeCurrentPage = Math.min(page, Math.max(totalPages, 1));

  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, safeCurrentPage, perPage]);

  return {
    items: paginatedItems,
    totalItems,
    totalPages,
    currentPage: safeCurrentPage,
    isLoading: query.isLoading,
  };
}

export function useWardsFilterOptions() {
  const countiesQuery = useLiveQuery(
    (q) =>
      q
        .from({ w: wardsCollection })
        .select(({ w }) => ({ county: w.county }))
        .distinct(),
    [],
  );

  const constituenciesQuery = useLiveQuery(
    (q) =>
      q
        .from({ w: wardsCollection })
        .select(({ w }) => ({ constituency: w.constituency }))
        .distinct(),
    [],
  );

  const counties = useMemo(
    () =>
      (countiesQuery.data ?? [])
        .map((c) => c.county)
        .filter(Boolean)
        .sort(),
    [countiesQuery.data],
  );

  const constituencies = useMemo(
    () =>
      (constituenciesQuery.data ?? [])
        .map((c) => c.constituency)
        .filter(Boolean)
        .sort(),
    [constituenciesQuery.data],
  );

  return { counties, constituencies };
}

export function useWardsTotalCount() {
  const query = useLiveQuery(
    (q) => q.from({ w: wardsCollection }).select(({ w }) => ({ id: w.id })),
    [],
  );
  return query.data?.length ?? 0;
}
