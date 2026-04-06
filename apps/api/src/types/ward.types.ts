import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const wardListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  countyCode: z.number().int().positive().optional(),
  constituencyCode: z.number().int().positive().optional(),
});

export const wardIdParamSchema = z.object({
  id: z.number().int().positive(),
});

export const wardByLocationSchema = z.object({
  lat: z.number().min(-90).max(90).default(0),
  lng: z.number().min(-180).max(180).default(0),
  limit: z.number().int().min(1).max(10).default(1),
});

export type WardListQuery = z.infer<typeof wardListSchema>;
export type WardIdParam = z.infer<typeof wardIdParamSchema>;
