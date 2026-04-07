import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { wardSuggestionsListQueryOptions } from "@/data-access-layer/ward-suggestions/ward-suggestion-query-options";
import { WardSuggestionCard } from "@/components/ward-suggestions/WardSuggestionCard";
import { Button } from "@/components/ui/button";
import { PlusIcon, InboxIcon, Loader2Icon } from "lucide-react";
import { z } from "zod";

const searchParams = z.object({
  page: z.coerce.number().positive().default(1),
  perPage: z.coerce.number().positive().default(20),
});

export const Route = createFileRoute("/_public/_authenticated/suggestions/wards/")({
  component: WardSuggestionsListPage,
  validateSearch: (search) => searchParams.parse(search),
});

function WardSuggestionsListPage() {
  const search = Route.useSearch();
  const { data, isLoading, isError } = useQuery(
    wardSuggestionsListQueryOptions({ page: search.page, perPage: search.perPage }),
  );

  return (
    <div className="container mx-auto max-w-3xl space-y-6 py-8 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Ward Suggestions</h1>
          <p className="text-sm text-muted-foreground">
            Track the status of your ward-related suggestions
          </p>
        </div>
        <Button asChild>
          <Link to="/wards/list" search={{ q: "", page: 1, perPage: 50, sortBy: "name", sortOrder: "asc" }}>
            <PlusIcon className="mr-2 size-4" />
            Browse Wards
          </Link>
        </Button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {isError && (
        <div className="rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load ward suggestions. Please try again.
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
          <InboxIcon className="size-12" />
          <p>No ward suggestions yet</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/wards/list" search={{ q: "", page: 1, perPage: 50, sortBy: "name", sortOrder: "asc" }}>Browse wards to suggest changes</Link>
          </Button>
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="space-y-3">
          {data.items.map((item) => (
            <WardSuggestionCard
              key={item.id}
              id={item.id}
              suggestionType={item.suggestionType}
              status={item.status}
              wardId={item.wardId}
              currentName={item.currentName}
              proposedName={item.proposedName}
              reason={item.reason}
              createdAt={item.createdAt}
            />
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={search.page <= 1} asChild>
            <Link to="/suggestions/wards" search={{ ...search, page: search.page - 1 }}>
              Previous
            </Link>
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={search.page >= data.totalPages}
            asChild
          >
            <Link to="/suggestions/wards" search={{ ...search, page: search.page + 1 }}>
              Next
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
