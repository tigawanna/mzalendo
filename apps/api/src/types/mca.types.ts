import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const mcaListSchema = paginationSchema.merge(searchSchema).extend({
  wardCode: z.string().optional(),
  partyId: z.coerce.number().int().positive().optional(),
  active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export type McaListQuery = z.infer<typeof mcaListSchema>;
