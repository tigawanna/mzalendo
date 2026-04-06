import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const mcaListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  wardId: z.coerce.number().int().positive().optional(),
  partyId: z.coerce.number().int().positive().optional(),
  current: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export type McaListQuery = z.infer<typeof mcaListSchema>;
