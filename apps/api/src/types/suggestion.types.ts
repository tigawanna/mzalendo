import { z } from "zod";

const suggestionTypes = z.enum([
  "boundary_edit",
  "name_edit",
  "new_entity",
  "remove_entity",
  "leader_assignment",
]);

const targetTypes = z.enum([
  "county",
  "constituency",
  "ward",
  "governor",
  "mp",
  "mca",
]);

const suggestionStatuses = z.enum(["pending", "approved", "rejected"]);

const boundaryEditPayload = z.object({
  currentName: z.string(),
});

const nameEditPayload = z.object({
  currentName: z.string(),
  proposedName: z.string().min(1),
});

const newEntityPayload = z.object({
  proposedName: z.string().min(1),
  parentId: z.number().int().positive(),
  proposedCode: z.string().optional(),
});

const removeEntityPayload = z.object({
  currentName: z.string(),
});

const leaderAssignmentPayload = z.object({
  leaderName: z.string().min(1),
  entityType: z.enum(["county", "constituency", "ward"]),
  entityId: z.number().int().positive(),
  partyId: z.number().int().positive(),
  fromDate: z.string(),
  toDate: z.string().optional(),
});

export const createSuggestionSchema = z
  .object({
    suggestionType: suggestionTypes,
    targetType: targetTypes,
    targetId: z.number().int().positive().nullable(),
    reason: z.string().min(1).max(2000),
    payload: z.union([
      boundaryEditPayload,
      nameEditPayload,
      newEntityPayload,
      removeEntityPayload,
      leaderAssignmentPayload,
    ]),
    proposedGeometry: z.string().nullable().optional(),
  });

export const reviewSuggestionSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reviewNote: z.string().max(2000).optional(),
});

export const suggestionListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: suggestionStatuses.optional(),
  suggestionType: suggestionTypes.optional(),
  targetType: targetTypes.optional(),
});

export const suggestionIdSchema = z.object({
  id: z.string().uuid(),
});
