import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const countyListSchema = paginationSchema.merge(searchSchema);

export type CountyListQuery = z.infer<typeof countyListSchema>;
