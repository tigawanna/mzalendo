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
import { BoundaryEditor } from "./BoundaryEditor.lazy";
import { useCreateSuggestion } from "@/data-access-layer/suggestions/suggestion-mutations";
import {
  SUGGESTION_TYPES,
  SUGGESTION_TYPE_LABELS,
  GEOGRAPHIC_TARGET_TYPES,
  LEADER_TARGET_TYPES,
  TARGET_TYPE_LABELS,
  type SuggestionType,
  type TargetType,
  type GeographicTargetType,
} from "@repo/isomorphic/suggestion-types";
import { Loader2Icon, SendIcon } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

interface SuggestionFormProps {
  defaultTargetType?: TargetType;
  defaultTargetId?: number;
  defaultSuggestionType?: SuggestionType;
  existingGeojson?: string | null;
  existingName?: string;
}

export function SuggestionForm({
  defaultTargetType,
  defaultTargetId,
  defaultSuggestionType,
  existingGeojson,
  existingName,
}: SuggestionFormProps) {
  const navigate = useNavigate();
  const createMutation = useCreateSuggestion();

  const [suggestionType, setSuggestionType] = useState<SuggestionType>(
    defaultSuggestionType ?? "name_edit",
  );
  const [targetType, setTargetType] = useState<TargetType>(defaultTargetType ?? "ward");
  const [targetId, setTargetId] = useState<string>(defaultTargetId?.toString() ?? "");
  const [reason, setReason] = useState("");

  const [currentName, setCurrentName] = useState(existingName ?? "");
  const [proposedName, setProposedName] = useState("");

  const [parentId, setParentId] = useState("");
  const [proposedCode, setProposedCode] = useState("");

  const [leaderName, setLeaderName] = useState("");
  const [leaderEntityType, setLeaderEntityType] = useState<GeographicTargetType>("county");
  const [leaderEntityId, setLeaderEntityId] = useState("");
  const [partyId, setPartyId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [proposedGeometry, setProposedGeometry] = useState<string | null>(null);

  const showGeometryEditor =
    suggestionType === "boundary_edit" || suggestionType === "new_entity";

  const showTargetId =
    suggestionType !== "new_entity" && suggestionType !== "leader_assignment";

  const targetTypeOptions =
    suggestionType === "leader_assignment"
      ? LEADER_TARGET_TYPES
      : GEOGRAPHIC_TARGET_TYPES;

  function buildPayload(): Record<string, unknown> {
    switch (suggestionType) {
      case "boundary_edit":
        return { currentName };
      case "name_edit":
        return { currentName, proposedName };
      case "new_entity":
        return {
          proposedName,
          parentId: Number(parentId),
          ...(proposedCode ? { proposedCode } : {}),
        };
      case "remove_entity":
        return { currentName };
      case "leader_assignment":
        return {
          leaderName,
          entityType: leaderEntityType,
          entityId: Number(leaderEntityId),
          partyId: Number(partyId),
          fromDate,
          ...(toDate ? { toDate } : {}),
        };
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    await createMutation.mutateAsync({
      suggestionType,
      targetType,
      targetId: showTargetId && targetId ? Number(targetId) : null,
      reason,
      payload: buildPayload(),
      proposedGeometry: showGeometryEditor ? proposedGeometry : null,
    });

    void navigate({ to: "/suggestions" });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="suggestionType">Suggestion Type</Label>
          <Select
            value={suggestionType}
            onValueChange={(v) => setSuggestionType(v as SuggestionType)}
          >
            <SelectTrigger id="suggestionType">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUGGESTION_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {SUGGESTION_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetType">Target Type</Label>
          <Select
            value={targetType}
            onValueChange={(v) => setTargetType(v as TargetType)}
          >
            <SelectTrigger id="targetType">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {targetTypeOptions.map((t) => (
                <SelectItem key={t} value={t}>
                  {TARGET_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {showTargetId && (
        <div className="space-y-2">
          <Label htmlFor="targetId">Target ID</Label>
          <Input
            id="targetId"
            type="number"
            placeholder="ID of the entity to modify"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            required
          />
        </div>
      )}

      {(suggestionType === "boundary_edit" ||
        suggestionType === "name_edit" ||
        suggestionType === "remove_entity") && (
        <div className="space-y-2">
          <Label htmlFor="currentName">Current Name</Label>
          <Input
            id="currentName"
            placeholder="Current name of the entity"
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            required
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

      {suggestionType === "new_entity" && (
        <>
          <div className="space-y-2">
            <Label htmlFor="newProposedName">Proposed Name</Label>
            <Input
              id="newProposedName"
              placeholder="Name of the new entity"
              value={proposedName}
              onChange={(e) => setProposedName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="parentId">Parent Entity ID</Label>
              <Input
                id="parentId"
                type="number"
                placeholder="ID of the parent entity"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proposedCode">Code (optional)</Label>
              <Input
                id="proposedCode"
                placeholder="Official code if known"
                value={proposedCode}
                onChange={(e) => setProposedCode(e.target.value)}
              />
            </div>
          </div>
        </>
      )}

      {suggestionType === "leader_assignment" && (
        <>
          <div className="space-y-2">
            <Label htmlFor="leaderName">Leader Name</Label>
            <Input
              id="leaderName"
              placeholder="Full name of the leader"
              value={leaderName}
              onChange={(e) => setLeaderName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="leaderEntityType">Area Type</Label>
              <Select
                value={leaderEntityType}
                onValueChange={(v) => setLeaderEntityType(v as GeographicTargetType)}
              >
                <SelectTrigger id="leaderEntityType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GEOGRAPHIC_TARGET_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TARGET_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="leaderEntityId">Area ID</Label>
              <Input
                id="leaderEntityId"
                type="number"
                placeholder="ID of the area"
                value={leaderEntityId}
                onChange={(e) => setLeaderEntityId(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="partyId">Party ID</Label>
              <Input
                id="partyId"
                type="number"
                placeholder="Political party ID"
                value={partyId}
                onChange={(e) => setPartyId(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fromDate">From Date</Label>
              <Input
                id="fromDate"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toDate">To Date (optional)</Label>
              <Input
                id="toDate"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>
        </>
      )}

      {showGeometryEditor && (
        <div className="space-y-2">
          <Label>Boundary</Label>
          <p className="text-xs text-muted-foreground">
            {suggestionType === "boundary_edit"
              ? "Draw the proposed boundary on the map. The existing boundary is shown in red."
              : "Draw the boundary for the new entity on the map."}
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
        Submit Suggestion
      </Button>

      {createMutation.isError && (
        <p className="text-sm text-destructive">
          {createMutation.error.message}
        </p>
      )}
    </form>
  );
}
