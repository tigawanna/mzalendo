import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BoundaryEditor } from "@/components/suggestions/BoundaryEditor.lazy";
import { useCreateWardSuggestion } from "@/data-access-layer/ward-suggestions/ward-suggestion-mutations";
import { wardNearbyQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { Loader2Icon, SendIcon } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

interface WardSuggestionFormProps {
  wardId: number;
  wardName: string;
}

export function WardSuggestionForm({
  wardId,
  wardName,
}: WardSuggestionFormProps) {
  const navigate = useNavigate();
  const createMutation = useCreateWardSuggestion();

  const { data: wardData } = useQuery(wardNearbyQueryOptions(wardId));
  const existingGeojson = wardData?.data?.[0]?.geojson ?? null;

  const [proposedName, setProposedName] = useState("");
  const [proposedGeometry, setProposedGeometry] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const hasNameChange = proposedName.trim().length > 0 && proposedName.trim() !== wardName;
  const hasBoundaryChange = proposedGeometry !== null;
  const hasAnyChange = hasNameChange || hasBoundaryChange;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasAnyChange) return;

    const promises: Promise<unknown>[] = [];

    if (hasNameChange) {
      promises.push(
        createMutation.mutateAsync({
          suggestionType: "name_edit",
          wardId,
          currentName: wardName,
          proposedName: proposedName.trim(),
          reason,
        }),
      );
    }

    if (hasBoundaryChange) {
      promises.push(
        createMutation.mutateAsync({
          suggestionType: "boundary_edit",
          wardId,
          currentName: wardName,
          proposedGeometry: proposedGeometry,
          reason,
        }),
      );
    }

    await Promise.all(promises);
    void navigate({ to: "/suggestions/wards" });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label>Current Name</Label>
        <Input value={wardName} disabled />
      </div>

      <div className="space-y-2">
        <Label htmlFor="proposedName">Proposed Name</Label>
        <p className="text-xs text-muted-foreground">
          Leave blank if only suggesting a boundary change.
        </p>
        <Input
          id="proposedName"
          placeholder="What the name should be"
          value={proposedName}
          onChange={(e) => setProposedName(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Boundary</Label>
        <p className="text-xs text-muted-foreground">
          Draw a new boundary if the existing one is incorrect. The current boundary is shown in red.
          Skip if only suggesting a name change.
        </p>
        <BoundaryEditor
          existingGeojson={existingGeojson}
          onGeometryChange={setProposedGeometry}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Textarea
          id="reason"
          placeholder="Explain why this change should be made..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          required
          maxLength={2000}
        />
        <p className="text-xs text-muted-foreground">{reason.length}/2000</p>
      </div>

      <Button
        type="submit"
        disabled={createMutation.isPending || !hasAnyChange}
        className="w-full"
      >
        {createMutation.isPending ? (
          <Loader2Icon className="mr-2 size-4 animate-spin" />
        ) : (
          <SendIcon className="mr-2 size-4" />
        )}
        {hasNameChange && hasBoundaryChange
          ? "Submit Name & Boundary Suggestion"
          : hasNameChange
            ? "Submit Name Suggestion"
            : hasBoundaryChange
              ? "Submit Boundary Suggestion"
              : "Make a change to submit"}
      </Button>

      {createMutation.isError && (
        <p className="text-sm text-destructive">
          {createMutation.error.message}
        </p>
      )}
    </form>
  );
}
