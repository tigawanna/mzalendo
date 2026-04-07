import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useReviewSuggestion } from "@/data-access-layer/suggestions/suggestion-mutations";
import { CheckIcon, XIcon, Loader2Icon } from "lucide-react";

interface SuggestionReviewPanelProps {
  suggestionId: string;
  onReviewed?: () => void;
}

export function SuggestionReviewPanel({
  suggestionId,
  onReviewed,
}: SuggestionReviewPanelProps) {
  const [reviewNote, setReviewNote] = useState("");
  const reviewMutation = useReviewSuggestion(suggestionId);

  async function handleReview(action: "approve" | "reject") {
    await reviewMutation.mutateAsync({
      action,
      reviewNote: reviewNote || undefined,
    });
    onReviewed?.();
  }

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Review this suggestion</h3>
      <Textarea
        placeholder="Add a review note (optional)..."
        value={reviewNote}
        onChange={(e) => setReviewNote(e.target.value)}
        rows={3}
      />
      <div className="flex gap-2">
        <Button
          onClick={() => handleReview("approve")}
          disabled={reviewMutation.isPending}
          className="flex-1"
        >
          {reviewMutation.isPending ? (
            <Loader2Icon className="mr-2 size-4 animate-spin" />
          ) : (
            <CheckIcon className="mr-2 size-4" />
          )}
          Approve & Merge
        </Button>
        <Button
          variant="destructive"
          onClick={() => handleReview("reject")}
          disabled={reviewMutation.isPending}
          className="flex-1"
        >
          {reviewMutation.isPending ? (
            <Loader2Icon className="mr-2 size-4 animate-spin" />
          ) : (
            <XIcon className="mr-2 size-4" />
          )}
          Reject
        </Button>
      </div>
      {reviewMutation.isError && (
        <p className="text-sm text-destructive">
          {reviewMutation.error.message}
        </p>
      )}
    </div>
  );
}
