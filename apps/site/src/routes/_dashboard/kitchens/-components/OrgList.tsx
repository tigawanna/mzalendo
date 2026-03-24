import { SearchBox } from "@/components/search/SearchBox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useTSRSearchQuery } from "@/lib/tanstack/router/use-search-query";
import { getRelativeTimeString } from "@/utils/date-helpers";
import { count, ilike } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Building2, Plus } from "lucide-react";
import { useState } from "react";
import { EditOrg } from "./OrgDialogs";
import { createSortableColumns } from "@/lib/tanstack/db/sortable-columns";
import { TanstackDBColumnFilters } from "@/lib/tanstack/db/TanstackDBColumnfilters";
import { organizationsCollection } from "@/data-access-layer/orgs/organizations-collection";

export function OrgList() {
  const search = useSearch({ from: "/_dashboard/kitchens/" });
  const navigate = useNavigate();
  const [limit] = useState(10);
  const [offset, setOffset] = useState(0);

  const { debouncedValue, isDebouncing, keyword, setKeyword } = useTSRSearchQuery({
    search,
    navigate,
    query_param: "sq",
  });

  // Query for paginated data with limit/offset
  const query = useLiveQuery(
    (q) =>
      q
        .from({ orgs: organizationsCollection })
        .where(({ orgs }) => ilike(orgs.name, `%${debouncedValue}%`))
        .orderBy(({ orgs }) => orgs.createdAt, "desc")
        .limit(limit)
        .offset(offset)
        .select(({ orgs }) => ({
          id: orgs.id,
          name: orgs.name,
          slug: orgs.slug,
          logo: orgs.logo,
          metadata: orgs.metadata,
          createdAt: orgs.createdAt,
        })),
    [debouncedValue, limit, offset],
  );

  // Separate query for total count (without limit/offset)
  const countQuery = useLiveQuery(
    (q) =>
      q
        .from({ orgs: organizationsCollection })
        .where(({ orgs }) => ilike(orgs.name, `%${debouncedValue}%`))
        .select(({ orgs }) => ({
          total: count(orgs.id),
        })),
    [debouncedValue],
  );
  const sortableColumns = createSortableColumns(organizationsCollection, [
    { value: "name", label: "Name" },
    { value: "createdAt", label: "Created At" },
    { value: "slug", label: "Slug" },
  ]);

  const paginatedOrgs = query.data ?? [];
  const total = countQuery.data?.[0]?.total ?? 0;
  const page = Math.floor(offset / limit) + 1;
  const pageCount = Math.max(1, Math.ceil(total / limit));

  // Show empty state only when there's no data at all (initial load with no orgs)
  const hasNoOrgsAtAll =
    !query.isLoading && !countQuery.isLoading && total === 0 && !debouncedValue;

  if (hasNoOrgsAtAll) {
    return (
      <div className="mx-auto flex h-full w-full flex-col items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2 />
            </EmptyMedia>
            <EmptyTitle>No kitchens yet</EmptyTitle>
            <EmptyDescription>
              Create your first kitchen to get started on Mzalendo.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild size="lg" className="gap-2">
              <Link to="/kitchens/new">
                <Plus className="size-5" />
                Create your first kitchen
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full min-w-[90%] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Your kitchens</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage and view all your kitchens
          </p>
        </div>

        <div className="mt-3 md:mt-0">
          <Button asChild className="gap-2" size="sm">
            <Link to="/kitchens/new">
              <Plus className="size-4" />
              New kitchen
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex items-end gap-3">
        <SearchBox {...{ debouncedValue, isDebouncing, keyword, setKeyword }} />
        <Button asChild size="icon" variant="outline" className="shrink-0" title="Add kitchen">
          <Link to="/kitchens/new">
            <Plus className="size-5" />
          </Link>
        </Button>
        <TanstackDBColumnFilters
          collection={organizationsCollection}
          sortableColumns={sortableColumns}
          search={search}
          navigate={navigate}
          defaultSortBy="createdAt"
        />
      </div>

      <div className="@container overflow-hidden rounded-md border">
        {/* Mobile Card View */}
        <div className="block @md:hidden">
          {query.isLoading ? (
            <div className="space-y-4 p-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-3">
                    <Skeleton className="h-5 w-3/4" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Skeleton className="mb-1 h-3 w-16" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div>
                      <Skeleton className="mb-2 h-3 w-16" />
                      <Skeleton className="h-5 w-24" />
                    </div>
                    <div>
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : paginatedOrgs.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-muted-foreground mb-4">
                No organizations found
                {debouncedValue ? " matching your search" : ""}
              </p>
              {debouncedValue && (
                <Button
                  onClick={() => {
                    setKeyword("");
                    setOffset(0);
                  }}
                >
                  Clear Filter
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4 p-4">
              {paginatedOrgs?.map((org) => (
                <Card
                  key={org.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() =>
                    navigate({
                      to: `/kitchens/$kitchenId`,
                      params: { kitchenId: org.id },
                    })
                  }
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{org.name ?? "—"}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-muted-foreground mb-1 text-xs">Slug</p>
                      <p className="font-mono text-sm">{org.slug}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-2 text-xs">Status</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{org.id.slice(0, 8)}</Badge>
                      </div>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Created</p>
                      <p className="text-sm" title={String(org.createdAt ?? "")}>
                        {org.createdAt ? getRelativeTimeString(new Date(org.createdAt)) : "—"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden @md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-8 w-16" />
                    </TableCell>
                  </TableRow>
                ))
              ) : paginatedOrgs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center">
                    <div>
                      <p className="text-muted-foreground mb-4">
                        No organizations found
                        {debouncedValue ? " matching your search" : ""}
                      </p>
                      {debouncedValue && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setKeyword("");
                            setOffset(0);
                          }}
                        >
                          Clear Filter
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrgs.map((org) => (
                  <TableRow
                    key={org.id}
                    className="hover:bg-muted/50 cursor-pointer"
                    onClick={() =>
                      navigate({
                        to: `/kitchens/$kitchenId`,
                        params: { kitchenId: org.id },
                      })
                    }
                  >
                    <TableCell className="font-medium">{org.name ?? "—"}</TableCell>
                    <TableCell>
                      <code className="bg-muted rounded px-2 py-1 text-xs">{org.slug}</code>
                    </TableCell>
                    <TableCell title={String(org.createdAt ?? "")}>
                      {org.createdAt ? getRelativeTimeString(new Date(org.createdAt)) : "—"}
                    </TableCell>
                    <TableCell>
                      <div onClick={(e) => e.stopPropagation()}>
                        <EditOrg
                          org={{
                            organizationId: org.id,
                            body: {
                              name: org.name,
                              slug: org.slug,
                              logo: org.logo ?? undefined,
                              metadata: org.metadata,
                            },
                          }}
                          triggerLabel="Edit"
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between">
          <div className="text-muted-foreground text-sm">
            {total > 0 ? (
              <span>
                Showing <span className="font-medium">{offset + 1}</span>–
                <span className="font-medium">{Math.min(offset + limit, total)}</span> of{" "}
                <span className="font-medium">{total}</span>
              </span>
            ) : (
              <span>—</span>
            )}
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  aria-disabled={page <= 1}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page <= 1) return;
                    setOffset(Math.max(0, offset - limit));
                  }}
                />
              </PaginationItem>

              {Array.from({ length: Math.min(pageCount, 7) }).map((_, i) => {
                const start = Math.max(1, Math.min(page - 3, pageCount - 6));
                const p = start + i;
                if (p > pageCount) return null;
                return (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href="#"
                      isActive={p === page}
                      onClick={(e) => {
                        e.preventDefault();
                        setOffset((p - 1) * limit);
                      }}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              <PaginationItem>
                <PaginationNext
                  aria-disabled={page >= pageCount}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page >= pageCount) return;
                    setOffset(offset + limit);
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
