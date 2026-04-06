import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const constituencyListSchema = paginationSchema.extend({
  ...searchSchema.shape,
  countyCode: z.number().int().positive().optional(),
});

export type ConstituencyListQuery = z.infer<typeof constituencyListSchema>;
