import { z } from "zod";

export const wardsQuerySchema = z.object({
  ward_id: z.coerce.number().int().positive().optional(),
  county: z.string().min(1).optional(),
  constituency: z.string().min(1).optional(),
});

export const wardIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type WardsQuery = z.infer<typeof wardsQuerySchema>;
export type WardIdParam = z.infer<typeof wardIdParamSchema>;
