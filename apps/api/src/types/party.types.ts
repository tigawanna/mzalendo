import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const partyListSchema = paginationSchema.extend(searchSchema.shape);

export type PartyListQuery = z.infer<typeof partyListSchema>;
