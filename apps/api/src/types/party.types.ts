import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const partyListSchema = paginationSchema.merge(searchSchema);

export type PartyListQuery = z.infer<typeof partyListSchema>;
