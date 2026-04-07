import { Badge } from "@/components/ui/badge";
import { SUGGESTION_STATUS_LABELS, type SuggestionStatus } from "@repo/isomorphic/suggestion-types";

const STATUS_VARIANT_MAP: Record<SuggestionStatus, "default" | "secondary" | "destructive"> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
};

interface SuggestionStatusBadgeProps {
  status: SuggestionStatus;
}

export function SuggestionStatusBadge({ status }: SuggestionStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANT_MAP[status]}>
      {SUGGESTION_STATUS_LABELS[status]}
    </Badge>
  );
}
