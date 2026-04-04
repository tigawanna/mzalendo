import { z } from "zod";

function stripEmpty(val: unknown): unknown {
  if (typeof val !== "object" || val === null) return val;
  return Object.fromEntries(
    Object.entries(val as Record<string, unknown>).filter(
      ([, v]) => v !== undefined && v !== "",
    ),
  );
}

export function querySchema<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess(stripEmpty, schema);
}

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().min(1).max(2000).default(30),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export const searchSchema = z.object({
  q: z.string().min(1).optional(),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

export function buildPaginatedResponse<T>(params: {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
}): PaginatedResponse<T> {
  return {
    items: params.items,
    page: params.page,
    perPage: params.perPage,
    totalItems: params.totalItems,
    totalPages: Math.ceil(params.totalItems / params.perPage),
  };
}
