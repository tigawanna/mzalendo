import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  suggestionDetailQueryOptions,
  suggestionGeometryQueryOptions,
} from "@/data-access-layer/suggestions/suggestion-query-options";
import { SuggestionStatusBadge } from "@/components/suggestions/SuggestionStatusBadge";
import { BoundaryDiff } from "@/components/suggestions/BoundaryDiff";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SUGGESTION_TYPE_LABELS,
  TARGET_TYPE_LABELS,
  type SuggestionStatus,
  type SuggestionType,
  type TargetType,
} from "@repo/isomorphic/suggestion-types";
import { ArrowLeftIcon, CalendarIcon, Loader2Icon, MapPinIcon, UserIcon } from "lucide-react";

export const Route = createFileRoute("/_public/_authenticated/suggestions/$id")({
  component: SuggestionDetailPage,
});

function SuggestionDetailPage() {
  const { id } = Route.useParams();
  const { data: suggestion, isLoading, isError } = useQuery(suggestionDetailQueryOptions(id));

  const hasBoundary =
    suggestion?.suggestionType === "boundary_edit" ||
    suggestion?.suggestionType === "new_entity";

  const { data: geometry } = useQuery({
    ...suggestionGeometryQueryOptions(id),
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
          Failed to load suggestion details.
        </div>
      </div>
    );
  }

  const payload = suggestion.payload as Record<string, unknown>;

  return (
    <div className="container mx-auto max-w-3xl space-y-6 py-8 overflow-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/suggestions" search={{ page: 1, perPage: 50 }}>
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">
              {SUGGESTION_TYPE_LABELS[suggestion.suggestionType as SuggestionType]}
            </h1>
            <SuggestionStatusBadge status={suggestion.status as SuggestionStatus} />
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="size-3" />
              {TARGET_TYPE_LABELS[suggestion.targetType as TargetType]}
              {suggestion.targetId && ` #${suggestion.targetId}`}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarIcon className="size-3" />
              {new Date(suggestion.createdAt).toLocaleDateString()}
            </span>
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
            {Object.entries(payload).map(([key, value]) => (
              <div key={key} className="grid grid-cols-3 gap-2">
                <dt className="font-medium text-muted-foreground capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </dt>
                <dd className="col-span-2">{String(value ?? "—")}</dd>
              </div>
            ))}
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
