import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const wardListSchema = paginationSchema.merge(searchSchema).extend({
  countyCode: z.coerce.number().int().positive().optional(),
  constituencyCode: z.coerce.number().int().positive().optional(),
});

export type WardListQuery = z.infer<typeof wardListSchema>;
