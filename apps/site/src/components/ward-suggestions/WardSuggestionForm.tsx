import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BoundaryEditor } from "@/components/suggestions/BoundaryEditor";
import { useCreateWardSuggestion } from "@/data-access-layer/ward-suggestions/ward-suggestion-mutations";
import {
  WARD_SUGGESTION_TYPES,
  WARD_SUGGESTION_TYPE_LABELS,
  type WardSuggestionType,
} from "@repo/isomorphic/suggestion-types";
import { Loader2Icon, SendIcon } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

interface WardSuggestionFormProps {
  defaultWardId?: number;
  defaultWardName?: string;
  defaultSuggestionType?: WardSuggestionType;
  existingGeojson?: string | null;
}

export function WardSuggestionForm({
  defaultWardId,
  defaultWardName,
  defaultSuggestionType,
  existingGeojson,
}: WardSuggestionFormProps) {
  const navigate = useNavigate();
  const createMutation = useCreateWardSuggestion();

  const [suggestionType, setSuggestionType] = useState<WardSuggestionType>(
    defaultSuggestionType ?? "name_edit",
  );
  const [currentName, setCurrentName] = useState(defaultWardName ?? "");
  const [proposedName, setProposedName] = useState("");
  const [proposedWardCode, setProposedWardCode] = useState("");
  const [proposedGeometry, setProposedGeometry] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const showBoundaryEditor = suggestionType === "boundary_edit" || suggestionType === "new_ward";
  const showCurrentName =
    suggestionType === "boundary_edit" ||
    suggestionType === "name_edit" ||
    suggestionType === "remove_ward";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const base = { reason };

    switch (suggestionType) {
      case "boundary_edit":
        if (!defaultWardId) return;
        await createMutation.mutateAsync({
          ...base,
          suggestionType: "boundary_edit",
          wardId: defaultWardId,
          currentName,
          proposedGeometry: proposedGeometry ?? "",
        });
        break;
      case "name_edit":
        if (!defaultWardId) return;
        await createMutation.mutateAsync({
          ...base,
          suggestionType: "name_edit",
          wardId: defaultWardId,
          currentName,
          proposedName,
        });
        break;
      case "new_ward":
        await createMutation.mutateAsync({
          ...base,
          suggestionType: "new_ward",
          proposedName,
          proposedConstituencyId: 1,
          ...(proposedWardCode ? { proposedWardCode } : {}),
          ...(proposedGeometry ? { proposedGeometry } : {}),
        });
        break;
      case "remove_ward":
        if (!defaultWardId) return;
        await createMutation.mutateAsync({
          ...base,
          suggestionType: "remove_ward",
          wardId: defaultWardId,
          currentName,
        });
        break;
    }

    void navigate({ to: "/suggestions" });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="suggestionType">Suggestion Type</Label>
        <Select
          value={suggestionType}
          onValueChange={(v) => setSuggestionType(v as WardSuggestionType)}
        >
          <SelectTrigger id="suggestionType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WARD_SUGGESTION_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {WARD_SUGGESTION_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showCurrentName && (
        <div className="space-y-2">
          <Label htmlFor="currentName">Current Name</Label>
          <Input
            id="currentName"
            placeholder="Current name of the ward"
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            required
            disabled={!!defaultWardName}
          />
        </div>
      )}

      {suggestionType === "name_edit" && (
        <div className="space-y-2">
          <Label htmlFor="proposedName">Proposed Name</Label>
          <Input
            id="proposedName"
            placeholder="What the name should be"
            value={proposedName}
            onChange={(e) => setProposedName(e.target.value)}
            required
          />
        </div>
      )}

      {suggestionType === "new_ward" && (
        <>
          <div className="space-y-2">
            <Label htmlFor="newProposedName">Ward Name</Label>
            <Input
              id="newProposedName"
              placeholder="Name of the new ward"
              value={proposedName}
              onChange={(e) => setProposedName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proposedWardCode">Ward Code (optional)</Label>
            <Input
              id="proposedWardCode"
              placeholder="Official ward code if known"
              value={proposedWardCode}
              onChange={(e) => setProposedWardCode(e.target.value)}
              maxLength={10}
            />
          </div>
        </>
      )}

      {showBoundaryEditor && (
        <div className="space-y-2">
          <Label>Boundary</Label>
          <p className="text-xs text-muted-foreground">
            {suggestionType === "boundary_edit"
              ? "Draw the proposed boundary. The existing boundary is shown in red."
              : "Draw the boundary for the new ward."}
          </p>
          <BoundaryEditor
            existingGeojson={existingGeojson}
            onGeometryChange={setProposedGeometry}
          />
        </div>
      )}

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
        disabled={createMutation.isPending}
        className="w-full"
      >
        {createMutation.isPending ? (
          <Loader2Icon className="mr-2 size-4 animate-spin" />
        ) : (
          <SendIcon className="mr-2 size-4" />
        )}
        Submit Ward Suggestion
      </Button>

      {createMutation.isError && (
        <p className="text-sm text-destructive">
          {createMutation.error.message}
        </p>
      )}
    </form>
  );
}
