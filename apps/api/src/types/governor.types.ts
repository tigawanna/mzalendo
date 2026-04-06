import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const governorListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  countyCode: z.coerce.number().int().positive().optional(),
  partyId: z.coerce.number().int().positive().optional(),
  current: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export type GovernorListQuery = z.infer<typeof governorListSchema>;
