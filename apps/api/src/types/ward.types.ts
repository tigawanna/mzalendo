import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const wardListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  countyCode: z.coerce.number().int().positive().optional(),
  constituencyCode: z.coerce.number().int().positive().optional(),
});

export const wardIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const wardByLocationSchema = z.object({
  lat: z.coerce.number().min(-90).max(90).default(0),
  lng: z.coerce.number().min(-180).max(180).default(0),
  limit: z.coerce.number().int().min(1).max(10).default(1),
});

export const wardCursorSchema = z.object({
  cursor: z.string().optional(),
  direction: z.enum(["forward", "backward"]).default("forward"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  sortBy: z.enum(["name", "distance"]).default("name"),
  q: z.string().min(1).optional(),
  countyCode: z.coerce.number().int().positive().optional(),
  constituencyCode: z.coerce.number().int().positive().optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

export type WardListQuery = z.infer<typeof wardListSchema>;
export type WardCursorQuery = z.infer<typeof wardCursorSchema>;
export type WardIdParam = z.infer<typeof wardIdParamSchema>;
