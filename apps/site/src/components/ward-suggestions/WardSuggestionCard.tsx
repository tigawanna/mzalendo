import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SuggestionStatusBadge } from "@/components/suggestions/SuggestionStatusBadge";
import {
  WARD_SUGGESTION_TYPE_LABELS,
  type WardSuggestionType,
  type SuggestionStatus,
} from "@repo/isomorphic/suggestion-types";
import { Link } from "@tanstack/react-router";
import { CalendarIcon, MapPinIcon } from "lucide-react";

interface WardSuggestionCardProps {
  id: string;
  suggestionType: string;
  status: string;
  wardId: number | null;
  currentName: string | null;
  proposedName: string | null;
  reason: string;
  createdAt: string;
  linkPrefix?: string;
  submitterName?: string | null;
  submitterEmail?: string | null;
}

export function WardSuggestionCard({
  id,
  suggestionType,
  status,
  currentName,
  proposedName,
  reason,
  createdAt,
  linkPrefix = "/suggestions/wards",
  submitterName,
}: WardSuggestionCardProps) {
  const label =
    WARD_SUGGESTION_TYPE_LABELS[suggestionType as WardSuggestionType] ?? suggestionType;

  const nameDisplay =
    suggestionType === "name_edit" && currentName && proposedName
      ? `${currentName} → ${proposedName}`
      : currentName ?? proposedName;

  return (
    <Link to={`${linkPrefix}/${id}`}>
      <Card className="transition-colors hover:bg-accent/50">
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
          <div className="flex-1 space-y-1">
            <CardTitle className="text-sm font-medium">{label}</CardTitle>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {nameDisplay && (
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon className="size-3" />
                  {nameDisplay}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3" />
                {new Date(createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <SuggestionStatusBadge status={status as SuggestionStatus} />
        </CardHeader>
        <CardContent className="pt-0">
          <p className="line-clamp-2 text-sm text-muted-foreground">{reason}</p>
          {submitterName && (
            <p className="mt-2 text-xs text-muted-foreground">by {submitterName}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
