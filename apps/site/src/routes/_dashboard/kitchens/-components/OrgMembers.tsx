import { UserActionsDialog } from "@/components/admin/shared/UserActionsDialog";
import { RoleIcons } from "@/components/identity/RoleIcons";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { organizationMembersCollection } from "@/data-access-layer/orgs/organization-members-collection";

import { BetterAuthUserRoles } from "@/lib/better-auth/client";
import { TanstackDBColumnFilters } from "@/lib/tanstack/db/TanstackDBColumnfilters";
import { createSortableColumns } from "@/lib/tanstack/db/sortable-columns";
import { useTSRSearchQuery } from "@/lib/tanstack/router/use-search-query";
import { getRelativeTimeString } from "@/utils/date-helpers";
import { IdealListResponseMetadata } from "@/utils/types/response";
import { and, count, eq, like, or } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Settings, Users } from "lucide-react";
import { useState } from "react";

interface OrgMembersProps {
  orgId: string;
}

interface StaffSearchParams extends Record<string, unknown> {
  searchValue?: string;
  limit?: number;
  page?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  filterField?: string;
  filterValue?: string | number | boolean;
}

import type { OrganizationMember } from "@/data-access-layer/orgs/organization-members-collection";

const sortableColumns = createSortableColumns(organizationMembersCollection, [
  { value: "createdAt", label: "Joined" },
  { value: "role", label: "Role" },
  { value: "userId", label: "User ID" },
]) as any;

export function OrgMembers({ orgId }: OrgMembersProps) {
  const qc = useQueryClient();
  const staffFrom = "/_dashboard/kitchens/$kitchenId/staff";
  const search = useSearch({ from: staffFrom }) as StaffSearchParams;
  // @ts-expect-error TS2820 - route path literal differs from generated FromPathOption
  const navigate = useNavigate({ from: staffFrom });
  // const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<(typeof membersList)[0] | null>(null);

  // Centralized search/filter state management
  const { debouncedValue, isDebouncing, keyword, setKeyword, setSearchParams } = useTSRSearchQuery({
    search,
    navigate,
    query_param: "searchValue",
  });

  const limit = search.limit ?? 10;
  const page = search.page ?? 1;
  const sortBy = search.sortBy ?? "createdAt";
  const sortDirection = search.sortDirection ?? "desc";

  // Query for paginated data with limit/offset
  const query = useLiveQuery(
    (q) => {
      const members: any = organizationMembersCollection;
      let dbQuery = q
        .from({ members })
        .where(({ members: m }: any) =>
          and(eq((m as any).organizationId, orgId), eq((m as any).page, page)),
        );

      if (debouncedValue) {
        const searchTerm = `%${debouncedValue}%`;
        dbQuery = dbQuery.where(({ members: m }: any) =>
          or(like((m as any).user?.email, searchTerm), like((m as any).user?.name, searchTerm)),
        );
      }

      if (search.filterField === "role" && search.filterValue) {
        dbQuery = dbQuery.where(({ members: m }: any) =>
          eq((m as any).role, search.filterValue as string),
        );
      }

      return dbQuery
        .orderBy(({ members: m }: any) => (m as any)[sortBy], sortDirection)
        .limit(limit);
    },
    [orgId, debouncedValue, search.filterField, search.filterValue, sortBy, sortDirection, limit],
  );

  // Separate query for total count (without limit/offset)
  const countQuery = useLiveQuery(
    (q) => {
      const members: any = organizationMembersCollection;
      let dbQuery = q
        .from({ members })
        .where(({ members: m }: any) => eq((m as any).organizationId, orgId));

      if (debouncedValue) {
        const searchTerm = `%${debouncedValue}%`;
        dbQuery = dbQuery.where(({ members: m }: any) =>
          or(like((m as any).user?.email, searchTerm), like((m as any).user?.name, searchTerm)),
        );
      }

      if (search.filterField === "role" && search.filterValue) {
        dbQuery = dbQuery.where(({ members: m }: any) =>
          eq((m as any).role, search.filterValue as string),
        );
      }

      return dbQuery.select(({ members: m }: any) => ({ total: count((m as any).id) }));
    },
    [orgId, debouncedValue, search.filterField, search.filterValue],
  );

  const metadata = qc.getQueryData<IdealListResponseMetadata>([
    "organizations",
    "members",
    orgId,
    1,
    "metadata",
  ]);

  // const metadata = useQuery<IdealListResponseMetadata>({
  //   queryKey: ["organizations", "members", orgId, search.page ?? 1, "metadata"],
  //   enabled: !!orgId,
  // });

  console.log(" == metadata:", metadata); // --- DEBUG ---

  const membersList = (query.data ?? []) as OrganizationMember[];

  const total = countQuery.data?.[0]?.total ?? 0;

  const pageCount = Math.max(1, Math.ceil(total / limit));

  if (query.isLoading) {
    return (
      <div className="mx-auto flex h-full w-full flex-col items-center justify-center p-6">
        <div className="text-muted-foreground">Loading members…</div>
      </div>
    );
  }

  return (
    <div className="h-full w-full min-w-[90%] space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate({ to: `/kitchens/$kitchenId`, params: { kitchenId: orgId } })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">Organization Members</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage members and their roles</p>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex items-end gap-3">
        <SearchBox {...{ debouncedValue, isDebouncing, keyword, setKeyword }} />
        <TanstackDBColumnFilters
          collection={organizationMembersCollection as any}
          sortableColumns={sortableColumns as any}
          search={search}
          navigate={navigate}
        />
      </div>

      {/* Empty/Loading state */}
      {(membersList.length === 0 || query.isLoading) && (
        <div className="mx-auto flex min-h-[70%] max-w-2xl flex-col items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users />
              </EmptyMedia>
              <EmptyTitle>
                {query.isLoading
                  ? "Loading..."
                  : debouncedValue
                    ? "No members found"
                    : "No members yet"}
              </EmptyTitle>
              <EmptyDescription>
                {query.isLoading
                  ? "Fetching members data..."
                  : debouncedValue
                    ? "Try adjusting your search filters"
                    : "This organization doesn't have any members yet"}
              </EmptyDescription>
            </EmptyHeader>
            {debouncedValue && !query.isLoading && (
              <EmptyContent>
                <Button
                  variant="outline"
                  onClick={() => {
                    setKeyword("");
                    setSearchParams({
                      offset: 0,
                      filterField: undefined,
                      filterOperator: undefined,
                      filterValue: undefined,
                      sortBy: undefined,
                      sortDirection: undefined,
                      searchField: undefined,
                      searchOperator: undefined,
                      searchValue: undefined,
                    } as any);
                  }}
                >
                  Clear Search
                </Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      )}

      {/* Desktop Table View */}
      {membersList.length > 0 && (
        <div className="@container overflow-hidden rounded-md border">
          <div className="hidden @md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-15">Pic</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>

                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {membersList.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center justify-center">
                        <RoleIcons role={member.role as BetterAuthUserRoles} />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{member.user?.name ?? "—"}</TableCell>
                    <TableCell>{member.user?.email ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{member.role}</Badge>
                    </TableCell>
                    <TableCell title={String(member.createdAt ?? "")}>
                      {member.createdAt ? getRelativeTimeString(new Date(member.createdAt)) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedMember(member);
                          setActionsOpen(true);
                        }}
                      >
                        <Settings className="mr-1 h-4 w-4" />
                        Actions
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="block space-y-4 p-4 @md:hidden">
            {membersList.map((member) => (
              <Card key={member.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="shrink-0">
                      <RoleIcons role={member.role as BetterAuthUserRoles} />
                    </div>
                    <CardTitle className="min-w-0 truncate text-base">
                      {member.user?.name ?? "—"}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-muted-foreground mb-1 text-xs">Email</p>
                    <p className="text-sm wrap-break-word">{member.user?.email ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-2 text-xs">Role</p>
                    <Badge variant="outline">{member.role}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Joined</p>
                    <p className="text-sm" title={String(member.createdAt ?? "")}>
                      {member.createdAt ? getRelativeTimeString(new Date(member.createdAt)) : "—"}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setSelectedMember(member);
                      setActionsOpen(true);
                    }}
                  >
                    <Settings className="mr-1 h-4 w-4" />
                    Actions
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Pagination and Summary */}
      <div className="flex items-center justify-between">
        <div className="text-muted-foreground text-sm">
          Showing page {page} of {pageCount}, total {total} members
        </div>

        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                aria-disabled={page <= 1}
                onClick={(e) => {
                  e.preventDefault();
                  if (page <= 1) return;
                  setSearchParams({
                    page: page - 1,
                  });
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
                      setSearchParams({ page: p });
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
                  setSearchParams({ page: page + 1 });
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      {selectedMember && (
        <UserActionsDialog
          open={actionsOpen}
          onOpenChange={setActionsOpen}
          user={{
            id: selectedMember.userId,
            name: selectedMember.user?.name,
            email: selectedMember.user?.email ?? "",
            role: selectedMember.role,
            banned: false,
          }}
          orgId={orgId}
        />
      )}
    </div>
  );
}
