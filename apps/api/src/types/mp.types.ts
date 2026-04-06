import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const mpListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  constituencyCode: z.coerce.number().int().positive().optional(),
  partyId: z.coerce.number().int().positive().optional(),
  current: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export type MpListQuery = z.infer<typeof mpListSchema>;
