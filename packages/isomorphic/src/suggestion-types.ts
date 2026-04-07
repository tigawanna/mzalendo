export const SUGGESTION_TYPES = [
  "boundary_edit",
  "name_edit",
  "new_entity",
  "remove_entity",
  "leader_assignment",
] as const;
export type SuggestionType = (typeof SUGGESTION_TYPES)[number];

export const GEOGRAPHIC_TARGET_TYPES = ["county", "constituency", "ward"] as const;
export type GeographicTargetType = (typeof GEOGRAPHIC_TARGET_TYPES)[number];

export const LEADER_TARGET_TYPES = ["governor", "mp", "mca"] as const;
export type LeaderTargetType = (typeof LEADER_TARGET_TYPES)[number];

export const TARGET_TYPES = [...GEOGRAPHIC_TARGET_TYPES, ...LEADER_TARGET_TYPES] as const;
export type TargetType = (typeof TARGET_TYPES)[number];

export const SUGGESTION_STATUSES = ["pending", "approved", "rejected"] as const;
export type SuggestionStatus = (typeof SUGGESTION_STATUSES)[number];

export interface BoundaryEditPayload {
  currentName: string;
}

export interface NameEditPayload {
  currentName: string;
  proposedName: string;
}

export interface NewEntityPayload {
  proposedName: string;
  parentId: number;
  proposedCode?: string;
}

export interface RemoveEntityPayload {
  currentName: string;
}

export interface LeaderAssignmentPayload {
  leaderName: string;
  entityType: GeographicTargetType;
  entityId: number;
  partyId: number;
  fromDate: string;
  toDate?: string;
}

export type SuggestionPayload =
  | BoundaryEditPayload
  | NameEditPayload
  | NewEntityPayload
  | RemoveEntityPayload
  | LeaderAssignmentPayload;

export const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  boundary_edit: "Boundary Edit",
  name_edit: "Name Edit",
  new_entity: "New Entity",
  remove_entity: "Remove Entity",
  leader_assignment: "Leader Assignment",
};

export const TARGET_TYPE_LABELS: Record<TargetType, string> = {
  county: "County",
  constituency: "Constituency",
  ward: "Ward",
  governor: "Governor",
  mp: "MP",
  mca: "MCA",
};

export const SUGGESTION_STATUS_LABELS: Record<SuggestionStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const LEADER_TYPE_TO_GEOGRAPHIC: Record<LeaderTargetType, GeographicTargetType> = {
  governor: "county",
  mp: "constituency",
  mca: "ward",
};

export const GEOGRAPHIC_TO_LEADER_TYPE: Record<GeographicTargetType, LeaderTargetType> = {
  county: "governor",
  constituency: "mp",
  ward: "mca",
};

export const WARD_SUGGESTION_TYPES = [
  "boundary_edit",
  "name_edit",
  "new_ward",
  "remove_ward",
] as const;
export type WardSuggestionType = (typeof WARD_SUGGESTION_TYPES)[number];

export const WARD_SUGGESTION_TYPE_LABELS: Record<WardSuggestionType, string> = {
  boundary_edit: "Boundary Edit",
  name_edit: "Name Edit",
  new_ward: "New Ward",
  remove_ward: "Remove Ward",
};
