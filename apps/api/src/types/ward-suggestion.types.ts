import { z } from "zod";

export const wardSuggestionTypeEnum = z.enum([
  "boundary_edit",
  "name_edit",
  "new_ward",
  "remove_ward",
]);

export const suggestionStatusEnum = z.enum(["pending", "approved", "rejected"]);

const baseFields = {
  reason: z.string().min(1).max(2000),
};

export const createBoundaryEditSchema = z.object({
  ...baseFields,
  suggestionType: z.literal("boundary_edit"),
  wardId: z.number().int().positive(),
  currentName: z.string().min(1),
  proposedGeometry: z.string().min(1),
});

export const createNameEditSchema = z.object({
  ...baseFields,
  suggestionType: z.literal("name_edit"),
  wardId: z.number().int().positive(),
  currentName: z.string().min(1),
  proposedName: z.string().min(1),
});

export const createNewWardSchema = z.object({
  ...baseFields,
  suggestionType: z.literal("new_ward"),
  proposedName: z.string().min(1),
  proposedWardCode: z.string().max(10).optional(),
  proposedConstituencyId: z.number().int().positive(),
  proposedGeometry: z.string().optional(),
});

export const createRemoveWardSchema = z.object({
  ...baseFields,
  suggestionType: z.literal("remove_ward"),
  wardId: z.number().int().positive(),
  currentName: z.string().min(1),
});

export const createWardSuggestionSchema = z.discriminatedUnion("suggestionType", [
  createBoundaryEditSchema,
  createNameEditSchema,
  createNewWardSchema,
  createRemoveWardSchema,
]);

export const reviewWardSuggestionSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reviewNote: z.string().max(2000).optional(),
});

export const wardSuggestionListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: suggestionStatusEnum.optional(),
  suggestionType: wardSuggestionTypeEnum.optional(),
});

export const wardSuggestionIdSchema = z.object({
  id: z.string().min(1),
});
