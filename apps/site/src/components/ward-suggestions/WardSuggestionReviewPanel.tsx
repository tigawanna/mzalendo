import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useReviewWardSuggestion } from "@/data-access-layer/ward-suggestions/ward-suggestion-mutations";
import { CheckCircle2Icon, XCircleIcon, Loader2Icon } from "lucide-react";

interface WardSuggestionReviewPanelProps {
  suggestionId: string;
}

export function WardSuggestionReviewPanel({ suggestionId }: WardSuggestionReviewPanelProps) {
  const reviewMutation = useReviewWardSuggestion(suggestionId);
  const [reviewNote, setReviewNote] = useState("");

  async function handleReview(action: "approve" | "reject") {
    await reviewMutation.mutateAsync({
      action,
      ...(reviewNote ? { reviewNote } : {}),
    });
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <h3 className="text-sm font-semibold">Moderator Review</h3>

      <div className="space-y-2">
        <Label htmlFor="reviewNote">Review Note (optional)</Label>
        <Textarea
          id="reviewNote"
          placeholder="Add context for your decision..."
          value={reviewNote}
          onChange={(e) => setReviewNote(e.target.value)}
          rows={3}
          maxLength={2000}
        />
      </div>

      <div className="flex gap-2">
        <Button
          onClick={() => handleReview("approve")}
          disabled={reviewMutation.isPending}
          variant="default"
          className="flex-1"
        >
          {reviewMutation.isPending ? (
            <Loader2Icon className="mr-2 size-4 animate-spin" />
          ) : (
            <CheckCircle2Icon className="mr-2 size-4" />
          )}
          Approve & Merge
        </Button>
        <Button
          onClick={() => handleReview("reject")}
          disabled={reviewMutation.isPending}
          variant="destructive"
          className="flex-1"
        >
          {reviewMutation.isPending ? (
            <Loader2Icon className="mr-2 size-4 animate-spin" />
          ) : (
            <XCircleIcon className="mr-2 size-4" />
          )}
          Reject
        </Button>
      </div>

      {reviewMutation.isError && (
        <p className="text-sm text-destructive">{reviewMutation.error.message}</p>
      )}
    </div>
  );
}
