import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  wardSuggestionDetailQueryOptions,
  wardSuggestionGeometryQueryOptions,
} from "@/data-access-layer/ward-suggestions/ward-suggestion-query-options";
import { wardNearbyQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { SuggestionStatusBadge } from "@/components/suggestions/SuggestionStatusBadge";
import { BoundaryDiff } from "@/components/suggestions/BoundaryDiff.lazy";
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
  ArrowRightIcon,
  CalendarIcon,
  Loader2Icon,
  MapPinIcon,
  UserIcon,
} from "lucide-react";

export const Route = createFileRoute(
  "/_public/_authenticated/moderation/ward-suggestions/$id",
)({
  component: ModerationWardSuggestionDetailPage,
  ssr: false,
});

function ModerationWardSuggestionDetailPage() {
  const { id } = Route.useParams();

  const { data: suggestion, isLoading, isError } = useQuery(
    wardSuggestionDetailQueryOptions(id),
  );

  const { data: wardData } = useQuery({
    ...wardNearbyQueryOptions(suggestion?.wardId ?? 0),
    enabled: !!suggestion?.wardId,
  });

  const { data: geometry } = useQuery({
    ...wardSuggestionGeometryQueryOptions(id),
    enabled:
      !!suggestion &&
      (suggestion.suggestionType === "boundary_edit" ||
        suggestion.suggestionType === "new_ward"),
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

  const ward = wardData?.data?.[0];
  const typeLabel =
    WARD_SUGGESTION_TYPE_LABELS[suggestion.suggestionType as WardSuggestionType];

  return (
    <div className="container mx-auto max-w-3xl space-y-6 overflow-auto py-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/moderation/ward-suggestions">
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{typeLabel}</h1>
            <SuggestionStatusBadge status={suggestion.status as SuggestionStatus} />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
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

      {ward && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Ward Being Referenced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start justify-between gap-4">
              <dl className="grid gap-1.5 text-sm">
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">Name</dt>
                  <dd>{ward.name}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">Constituency</dt>
                  <dd>{ward.constituency}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">County</dt>
                  <dd>{ward.county}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">Ward Code</dt>
                  <dd className="font-mono text-xs">{ward.wardCode}</dd>
                </div>
              </dl>
              <Button variant="outline" size="sm" asChild>
                <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
                  <MapPinIcon className="mr-1.5 size-3" />
                  View Ward
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Proposed Change</CardTitle>
        </CardHeader>
        <CardContent>
          {suggestion.suggestionType === "name_edit" && (
            <div className="flex items-center gap-3 text-sm">
              <span className="rounded bg-destructive/10 px-2 py-1 font-medium text-destructive line-through">
                {suggestion.currentName}
              </span>
              <ArrowRightIcon className="size-4 text-muted-foreground" />
              <span className="rounded bg-green-500/10 px-2 py-1 font-medium text-green-600 dark:text-green-400">
                {suggestion.proposedName}
              </span>
            </div>
          )}

          {suggestion.suggestionType === "boundary_edit" && (
            <p className="text-sm text-muted-foreground">
              Boundary change proposed for <strong>{suggestion.currentName}</strong>.
              See the map comparison below.
            </p>
          )}

          {suggestion.suggestionType === "new_ward" && (
            <dl className="grid gap-1.5 text-sm">
              <div className="flex gap-2">
                <dt className="font-medium text-muted-foreground">Proposed Name</dt>
                <dd>{suggestion.proposedName}</dd>
              </div>
              {suggestion.proposedWardCode && (
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">Proposed Code</dt>
                  <dd className="font-mono text-xs">{suggestion.proposedWardCode}</dd>
                </div>
              )}
              {suggestion.proposedConstituencyId && (
                <div className="flex gap-2">
                  <dt className="font-medium text-muted-foreground">Constituency ID</dt>
                  <dd>{suggestion.proposedConstituencyId}</dd>
                </div>
              )}
            </dl>
          )}

          {suggestion.suggestionType === "remove_ward" && (
            <p className="text-sm text-destructive">
              Suggesting removal of ward <strong>{suggestion.currentName}</strong>.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Reason</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{suggestion.reason}</p>
        </CardContent>
      </Card>

      {(geometry || ward?.geojson) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">
              {suggestion.suggestionType === "boundary_edit"
                ? "Boundary Comparison"
                : "Ward Boundary"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BoundaryDiff
              currentGeojson={geometry?.currentGeometry ?? ward?.geojson ?? null}
              proposedGeojson={geometry?.proposedGeometry ?? null}
            />
          </CardContent>
        </Card>
      )}

      {suggestion.status === "pending" && (
        <WardSuggestionReviewPanel suggestionId={id} />
      )}

      {suggestion.reviewNote && (
        <Card>
          <CardHeader className="pb-3">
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
