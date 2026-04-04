import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const partyListSchema = paginationSchema.merge(searchSchema).extend({
  active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export type PartyListQuery = z.infer<typeof partyListSchema>;
