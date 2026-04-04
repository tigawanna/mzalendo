import { z } from "zod";
import { paginationSchema, searchSchema } from "./api.types";

export const constituencyListSchema = paginationSchema
  .merge(searchSchema)
  .extend({
    countyCode: z.coerce.number().int().positive().optional(),
  });

export type ConstituencyListQuery = z.infer<typeof constituencyListSchema>;
