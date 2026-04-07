import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { wardSuggestionsPendingQueryOptions } from "@/data-access-layer/ward-suggestions/ward-suggestion-query-options";
import { WardSuggestionCard } from "@/components/ward-suggestions/WardSuggestionCard";
import { Button } from "@/components/ui/button";
import { InboxIcon, Loader2Icon, ShieldCheckIcon } from "lucide-react";
import { z } from "zod";

const searchParams = z.object({
  page: z.coerce.number().positive().default(1),
  perPage: z.coerce.number().positive().default(20),
});

export const Route = createFileRoute(
  "/_public/_authenticated/moderation/ward-suggestions/",
)({
  component: ModerationWardSuggestionsPage,
  validateSearch: (search) => searchParams.parse(search),
});

function ModerationWardSuggestionsPage() {
  const search = Route.useSearch();
  const { data, isLoading, isError } = useQuery(
    wardSuggestionsPendingQueryOptions({ page: search.page, perPage: search.perPage }),
  );

  return (
    <div className="container mx-auto max-w-3xl space-y-6 py-8">
      <div className="flex items-center gap-3">
        <ShieldCheckIcon className="size-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Ward Suggestions Queue</h1>
          <p className="text-sm text-muted-foreground">
            Review and approve or reject pending ward suggestions
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {isError && (
        <div className="rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load pending ward suggestions.
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
          <InboxIcon className="size-12" />
          <p>No pending ward suggestions to review</p>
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
              linkPrefix="/moderation/ward-suggestions"
              submitterName={item.submitterName}
              submitterEmail={item.submitterEmail}
            />
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={search.page <= 1} asChild>
            <Link
              to="/moderation/ward-suggestions"
              search={{ ...search, page: search.page - 1 }}
            >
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
            <Link
              to="/moderation/ward-suggestions"
              search={{ ...search, page: search.page + 1 }}
            >
              Next
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
