import { z } from "zod";
import { listQueryParamsSchema } from "@api/db/helpers/QueryEngine";

export const wardsQuerySchema = listQueryParamsSchema.extend({
  ward_id: z.coerce.number().int().positive().optional(),
  county: z.string().min(1).optional(),
  constituency: z.string().min(1).optional(),
});

export const wardIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const wardByLocationSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  limit: z.coerce.number().int().min(1).max(10).default(1),
});

export type WardsQuery = z.infer<typeof wardsQuerySchema>;
export type WardIdParam = z.infer<typeof wardIdParamSchema>;
