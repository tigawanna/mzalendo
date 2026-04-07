import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  wardSuggestionDetailQueryOptions,
  wardSuggestionGeometryQueryOptions,
} from "@/data-access-layer/ward-suggestions/ward-suggestion-query-options";
import { SuggestionStatusBadge } from "@/components/suggestions/SuggestionStatusBadge";
import { BoundaryDiff } from "@/components/suggestions/BoundaryDiff";
import { WardSuggestionReviewPanel } from "@/components/ward-suggestions/WardSuggestionReviewPanel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  WARD_SUGGESTION_TYPE_LABELS,
  type WardSuggestionType,
  type SuggestionStatus,
} from "@repo/isomorphic/suggestion-types";
import {
  ArrowLeftIcon,
  CalendarIcon,
  Loader2Icon,
  MapPinIcon,
  UserIcon,
} from "lucide-react";

export const Route = createFileRoute(
  "/_public/_authenticated/moderation/ward-suggestions/$id",
)({
  component: ModerationWardSuggestionDetailPage,
});

function ModerationWardSuggestionDetailPage() {
  const { id } = Route.useParams();
  const { data: suggestion, isLoading, isError } = useQuery(
    wardSuggestionDetailQueryOptions(id),
  );

  const hasBoundary =
    suggestion?.suggestionType === "boundary_edit" ||
    suggestion?.suggestionType === "new_ward";

  const { data: geometry } = useQuery({
    ...wardSuggestionGeometryQueryOptions(id),
    enabled: !!suggestion && hasBoundary,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !suggestion) {
    return (
      <div className="container mx-auto max-w-3xl py-8">
        <div className="rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load ward suggestion details.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-6 py-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/moderation/ward-suggestions">
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">
              {WARD_SUGGESTION_TYPE_LABELS[suggestion.suggestionType as WardSuggestionType]}
            </h1>
            <SuggestionStatusBadge status={suggestion.status as SuggestionStatus} />
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {suggestion.currentName && (
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="size-3" />
                {suggestion.currentName}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <CalendarIcon className="size-3" />
              {new Date(suggestion.createdAt).toLocaleDateString()}
            </span>
            {suggestion.submitterName && (
              <span className="inline-flex items-center gap-1">
                <UserIcon className="size-3" />
                {suggestion.submitterName}
              </span>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Reason</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{suggestion.reason}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-2 text-sm">
            {suggestion.wardId && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground">Ward ID</dt>
                <dd className="col-span-2">{suggestion.wardId}</dd>
              </div>
            )}
            {suggestion.currentName && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground">Current Name</dt>
                <dd className="col-span-2">{suggestion.currentName}</dd>
              </div>
            )}
            {suggestion.proposedName && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground">Proposed Name</dt>
                <dd className="col-span-2">{suggestion.proposedName}</dd>
              </div>
            )}
            {suggestion.proposedWardCode && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground">Proposed Ward Code</dt>
                <dd className="col-span-2">{suggestion.proposedWardCode}</dd>
              </div>
            )}
            {suggestion.proposedConstituencyId && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground">Proposed Constituency ID</dt>
                <dd className="col-span-2">{suggestion.proposedConstituencyId}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {hasBoundary && geometry && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Boundary Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <BoundaryDiff
              currentGeojson={geometry.currentGeometry}
              proposedGeojson={geometry.proposedGeometry}
            />
          </CardContent>
        </Card>
      )}

      {suggestion.status === "pending" && (
        <WardSuggestionReviewPanel suggestionId={id} />
      )}

      {suggestion.reviewNote && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Reviewer Note</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{suggestion.reviewNote}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
