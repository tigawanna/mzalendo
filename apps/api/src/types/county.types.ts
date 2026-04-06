import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const countyListSchema = paginationSchema.extend(searchSchema.shape);

export type CountyListQuery = z.infer<typeof countyListSchema>;
