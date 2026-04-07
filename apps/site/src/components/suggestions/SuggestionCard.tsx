import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SuggestionStatusBadge } from "./SuggestionStatusBadge";
import {
  SUGGESTION_TYPE_LABELS,
  TARGET_TYPE_LABELS,
  type SuggestionStatus,
  type SuggestionType,
  type TargetType,
} from "@repo/isomorphic/suggestion-types";
import { Link } from "@tanstack/react-router";
import { CalendarIcon, TagIcon, MapPinIcon } from "lucide-react";

interface SuggestionCardProps {
  id: string;
  suggestionType: string;
  targetType: string;
  targetId: number | null;
  status: string;
  reason: string;
  createdAt: string;
  linkPrefix?: string;
  submitterName?: string;
  submitterImage?: string | null;
}

export function SuggestionCard({
  id,
  suggestionType,
  targetType,
  status,
  reason,
  createdAt,
  linkPrefix = "/suggestions",
  submitterName,
  submitterImage,
}: SuggestionCardProps) {
  return (
    <Link to={`${linkPrefix}/${id}`}>
      <Card className="transition-colors hover:bg-accent/50">
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
          <div className="flex-1 space-y-1">
            <CardTitle className="text-sm font-medium">
              {SUGGESTION_TYPE_LABELS[suggestionType as SuggestionType] ?? suggestionType}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="size-3" />
                {TARGET_TYPE_LABELS[targetType as TargetType] ?? targetType}
              </span>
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
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {submitterImage && (
                <img src={submitterImage} alt="" className="size-4 rounded-full" />
              )}
              <span>{submitterName}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
