import { useQuery } from "@tanstack/react-query";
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
  GEOGRAPHIC_TO_LEADER_TYPE,
  type SuggestionType,
  type TargetType,
  type GeographicTargetType,
} from "@repo/isomorphic/suggestion-types";
import { Loader2Icon, SendIcon } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { wardNearbyQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { useState } from "react";
import { Route } from "@/routes/_public/_authenticated/suggestions/new";

export function SuggestionForm() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const createMutation = useCreateSuggestion();

  const [proposedGeometry, setProposedGeometry] = useState<string | null>(null);

  const suggestionType: SuggestionType = search.suggestionType ?? "name_edit";
  const targetType: TargetType = search.targetType ?? "ward";
  const targetId = search.targetId;
  const existingName = search.existingName;
  const currentName = search.currentName ?? existingName ?? "";
  const proposedName = search.proposedName ?? "";
  const reason = search.reason ?? "";
  const parentId = search.parentId;
  const proposedCode = search.proposedCode ?? "";
  const leaderName = search.leaderName ?? "";
  const leaderEntityType: GeographicTargetType = search.leaderEntityType ?? "county";
  const leaderEntityId = search.leaderEntityId;
  const partyId = search.partyId;
  const fromDate = search.fromDate ?? "";
  const toDate = search.toDate ?? "";

  function updateSearch(patch: Record<string, unknown>) {
    void navigate({
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
    });
  }

  const incomingIsGeographic = GEOGRAPHIC_TARGET_TYPES.includes(
    (search.targetType ?? "ward") as GeographicTargetType,
  );
  const incomingGeoType = incomingIsGeographic
    ? (search.targetType as GeographicTargetType)
    : undefined;

  const isLeaderMode = suggestionType === "leader_assignment";
  const leaderAreaLocked = isLeaderMode && incomingIsGeographic && !!targetId;

  const resolvedLeaderEntityType: GeographicTargetType = leaderAreaLocked
    ? incomingGeoType!
    : leaderEntityType;
  const resolvedLeaderEntityId = leaderAreaLocked ? targetId : leaderEntityId;

  const resolvedTargetType: TargetType = isLeaderMode && incomingGeoType
    ? GEOGRAPHIC_TO_LEADER_TYPE[incomingGeoType]
    : targetType;

  const isGeographicTarget = GEOGRAPHIC_TARGET_TYPES.includes(
    targetType as GeographicTargetType,
  );

  const { data: wardData } = useQuery({
    ...wardNearbyQueryOptions(targetId ?? 0),
    enabled: isGeographicTarget && targetType === "ward" && !!targetId,
  });
  const existingGeojson = wardData?.data?.[0]?.geojson ?? null;

  const showGeometryEditor =
    suggestionType === "boundary_edit" || suggestionType === "new_entity";

  const showTargetId =
    suggestionType !== "new_entity" && suggestionType !== "leader_assignment";

  const targetTypeOptions =
    isLeaderMode
      ? LEADER_TARGET_TYPES
      : GEOGRAPHIC_TARGET_TYPES;

  const hasTargetLocked = !!targetId && !!existingName;

  function buildPayload() {
    switch (suggestionType) {
      case "boundary_edit":
        return { currentName } as const;
      case "name_edit":
        return { currentName, proposedName } as const;
      case "new_entity":
        return {
          proposedName,
          parentId: parentId ?? 0,
          ...(proposedCode ? { proposedCode } : {}),
        } as const;
      case "remove_entity":
        return { currentName } as const;
      case "leader_assignment":
        return {
          leaderName,
          entityType: resolvedLeaderEntityType,
          entityId: resolvedLeaderEntityId ?? 0,
          partyId: partyId ?? 0,
          fromDate,
          ...(toDate ? { toDate } : {}),
        } as const;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    await createMutation.mutateAsync({
      suggestionType,
      targetType: resolvedTargetType,
      targetId: showTargetId && targetId ? targetId : null,
      reason,
      payload: buildPayload(),
      proposedGeometry: showGeometryEditor ? proposedGeometry : null,
    });

    void navigate({ to: "/suggestions", search: { page: 1, perPage: 20 } });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="suggestionType">Suggestion Type</Label>
          <Select
            value={suggestionType}
            onValueChange={(v) => updateSearch({ suggestionType: v })}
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
            value={resolvedTargetType}
            onValueChange={(v) => updateSearch({ targetType: v })}
            disabled={hasTargetLocked || leaderAreaLocked}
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
          {leaderAreaLocked && existingName && (
            <p className="text-xs text-muted-foreground">
              Assigning a {TARGET_TYPE_LABELS[resolvedTargetType]} for {existingName}
            </p>
          )}
        </div>
      </div>

      {showTargetId && (
        <div className="space-y-2">
          <Label htmlFor="targetId">Target ID</Label>
          <Input
            id="targetId"
            type="number"
            placeholder="ID of the entity to modify"
            value={targetId ?? ""}
            onChange={(e) =>
              updateSearch({
                targetId: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            required
            disabled={hasTargetLocked}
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
            onChange={(e) => updateSearch({ currentName: e.target.value || undefined })}
            required
            disabled={!!existingName}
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
            onChange={(e) => updateSearch({ proposedName: e.target.value || undefined })}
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
              onChange={(e) => updateSearch({ proposedName: e.target.value || undefined })}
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
                value={parentId ?? ""}
                onChange={(e) =>
                  updateSearch({
                    parentId: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proposedCode">Code (optional)</Label>
              <Input
                id="proposedCode"
                placeholder="Official code if known"
                value={proposedCode}
                onChange={(e) => updateSearch({ proposedCode: e.target.value || undefined })}
              />
            </div>
          </div>
        </>
      )}

      {isLeaderMode && (
        <>
          <div className="space-y-2">
            <Label htmlFor="leaderName">Leader Name</Label>
            <Input
              id="leaderName"
              placeholder="Full name of the leader"
              value={leaderName}
              onChange={(e) => updateSearch({ leaderName: e.target.value || undefined })}
              required
            />
          </div>
          {leaderAreaLocked && existingName ? (
            <div className="rounded-md border bg-muted/30 px-4 py-3">
              <p className="text-sm font-medium">
                Area: {TARGET_TYPE_LABELS[resolvedLeaderEntityType]} — {existingName}
                <span className="ml-1 text-muted-foreground">(ID: {resolvedLeaderEntityId})</span>
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="leaderEntityType">Area Type</Label>
                <Select
                  value={resolvedLeaderEntityType}
                  onValueChange={(v) => updateSearch({ leaderEntityType: v })}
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
                  value={leaderEntityId ?? ""}
                  onChange={(e) =>
                    updateSearch({
                      leaderEntityId: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  required
                />
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="partyId">Party ID</Label>
            <Input
              id="partyId"
              type="number"
              placeholder="Political party ID"
              value={partyId ?? ""}
              onChange={(e) =>
                updateSearch({
                  partyId: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fromDate">From Date</Label>
              <Input
                id="fromDate"
                type="date"
                value={fromDate}
                onChange={(e) => updateSearch({ fromDate: e.target.value || undefined })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toDate">To Date (optional)</Label>
              <Input
                id="toDate"
                type="date"
                value={toDate}
                onChange={(e) => updateSearch({ toDate: e.target.value || undefined })}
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
          onChange={(e) => updateSearch({ reason: e.target.value || undefined })}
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
