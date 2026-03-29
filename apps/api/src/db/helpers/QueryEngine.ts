import type { DrizzleDB } from "@api/db/client/client";
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gt,
  ilike,
  lt,
  or,
  type SQL,
} from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { z } from "zod";

export function calculateOffset(page: number, perPage: number): number {
  return (page - 1) * perPage;
}

export function calculateTotalPages(totalItems: number, perPage: number): number {
  return Math.ceil(totalItems / perPage);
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
    totalPages: calculateTotalPages(params.totalItems, params.perPage),
    status: "success",
  };
}

export function buildOrderBy(params: {
  sortBy?: string;
  sortOrder: "asc" | "desc";
  columnMap: Record<string, PgColumn>;
  defaultColumn: PgColumn;
}): SQL {
  const { sortBy, sortOrder, columnMap, defaultColumn } = params;
  const column = sortBy && columnMap[sortBy] ? columnMap[sortBy] : defaultColumn;
  return sortOrder === "desc" ? desc(column) : asc(column);
}

export type InferSelectModel<T extends PgTable> = T["$inferSelect"];
export type InferInsertModel<T extends PgTable> = T["$inferInsert"];
export type TableColumns<T extends PgTable> = keyof T["$inferSelect"] & string;

export interface WhereClause {
  conditions: (SQL | undefined)[];
  operator: "and" | "or";
}

export interface ListPagedParams<TTable extends PgTable = PgTable> {
  page?: number;
  perPage?: number;
  sortBy?: TableColumns<TTable>;
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  searchOn?: TableColumns<TTable>[];
  where?: WhereClause;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  status: "success";
}

export interface CursorPaginationParams<TTable extends PgTable = PgTable> {
  cursor?: string;
  limit?: number;
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  searchOn?: TableColumns<TTable>[];
  where?: WhereClause;
}

export interface CursorConfig {
  timestampColumn: string;
  idColumn: string;
}

export interface InfinitePaginationResponse<T> {
  items: T[];
  nextCursor?: string;
  hasNextPage: boolean;
}

const DEFAULT_CURSOR_CONFIG: CursorConfig = {
  timestampColumn: "created_at",
  idColumn: "id",
};

export interface QueryEngineOptions {
  selectColumns?: Record<string, PgColumn>;
}

export class QueryEngine<
  TTable extends PgTable = PgTable,
  TSelect = InferSelectModel<TTable>,
  TInsert = InferInsertModel<TTable>,
> {
  private table: TTable;
  private db: DrizzleDB;
  private columns: Record<string, PgColumn>;
  private selectColumns?: Record<string, PgColumn>;

  constructor(db: DrizzleDB, table: TTable, options?: QueryEngineOptions) {
    this.db = db;
    this.table = table;
    this.columns = getTableColumns(table);
    this.selectColumns = options?.selectColumns;
  }

  private selectFrom() {
    const select = this.selectColumns ? this.db.select(this.selectColumns) : this.db.select();
    // @ts-expect-error - Drizzle generic type inference issue with PgTable
    return select.from(this.table);
  }

  private combineWhereConditions(whereClause?: WhereClause): SQL | undefined {
    if (!whereClause || whereClause.conditions.length === 0) {
      return undefined;
    }

    const validConditions = whereClause.conditions.filter(
      (cond): cond is SQL => cond !== undefined,
    );

    if (validConditions.length === 0) {
      return undefined;
    }

    return whereClause.operator === "or" ? or(...validConditions) : and(...validConditions);
  }

  private buildSearchConditions(
    searchTerm?: string,
    searchOn?: TableColumns<TTable>[],
  ): SQL | undefined {
    if (!searchTerm || !searchOn || searchOn.length === 0) {
      return undefined;
    }

    const searchConditions = searchOn
      .map((col) => {
        const column = this.columns[col];
        return column ? ilike(column, `%${searchTerm}%`) : null;
      })
      .filter((cond): cond is ReturnType<typeof ilike> => cond !== null);

    return searchConditions.length > 0 ? or(...searchConditions) : undefined;
  }

  private mergeConditions(...conditions: (SQL | undefined)[]): SQL | undefined {
    const valid = conditions.filter((c): c is SQL => c !== undefined);
    return valid.length > 0 ? and(...valid) : undefined;
  }

  async listPaged(params: ListPagedParams<TTable> = {}): Promise<PaginatedResponse<TSelect>> {
    const {
      page = 1,
      perPage = 30,
      sortBy,
      sortOrder = "asc",
      searchTerm,
      searchOn,
      where,
    } = params;

    const offset = calculateOffset(page, perPage);
    const whereCondition = this.combineWhereConditions(where);
    const searchCondition = this.buildSearchConditions(searchTerm, searchOn);
    const finalCondition = this.mergeConditions(whereCondition, searchCondition);

    const countQuery = this.db
      .select({ count: count() })
      // @ts-expect-error - Drizzle generic type inference issue with PgTable
      .from(this.table);

    const [{ count: totalItems }] = finalCondition
      ? await countQuery.where(finalCondition)
      : await countQuery;

    let query = this.selectFrom().limit(perPage).offset(offset);

    if (sortBy && this.columns[sortBy]) {
      const column = this.columns[sortBy];
      query = query.orderBy(sortOrder === "desc" ? desc(column) : asc(column)) as typeof query;
    }

    if (finalCondition) {
      query = query.where(finalCondition) as typeof query;
    }

    const items = await query;

    return buildPaginatedResponse({
      items: items as TSelect[],
      page,
      perPage,
      totalItems,
    });
  }

  async listInfinite(
    params: CursorPaginationParams<TTable> = {},
    cursorConfig: CursorConfig = DEFAULT_CURSOR_CONFIG,
  ): Promise<InfinitePaginationResponse<TSelect>> {
    const { cursor, limit = 20, sortOrder = "desc", searchTerm, searchOn, where } = params;

    const timestampCol = this.columns[cursorConfig.timestampColumn];
    const idCol = this.columns[cursorConfig.idColumn];

    if (!timestampCol || !idCol) {
      throw new Error(
        `Table must have '${cursorConfig.timestampColumn}' and '${cursorConfig.idColumn}' columns for cursor pagination`,
      );
    }

    const whereCondition = this.combineWhereConditions(where);
    const searchCondition = this.buildSearchConditions(searchTerm, searchOn);
    const baseConditions = this.mergeConditions(whereCondition, searchCondition);

    let query = this.selectFrom().limit(limit + 1);

    if (cursor) {
      const parsed = JSON.parse(cursor) as { timestamp: string; id: string };
      const cursorDate = new Date(parsed.timestamp);

      const cursorCondition =
        sortOrder === "desc"
          ? or(
              lt(timestampCol, cursorDate),
              and(eq(timestampCol, cursorDate), lt(idCol, parsed.id)),
            )
          : or(
              gt(timestampCol, cursorDate),
              and(eq(timestampCol, cursorDate), gt(idCol, parsed.id)),
            );

      const combined = this.mergeConditions(baseConditions, cursorCondition);
      if (combined) {
        query = query.where(combined) as typeof query;
      }
    } else if (baseConditions) {
      query = query.where(baseConditions) as typeof query;
    }

    query = query.orderBy(
      sortOrder === "desc" ? desc(timestampCol) : asc(timestampCol),
      sortOrder === "desc" ? desc(idCol) : asc(idCol),
    ) as typeof query;

    const items = await query;

    const hasNextPage = items.length > limit;
    const displayItems = items.slice(0, limit);

    let nextCursor: string | undefined;
    if (hasNextPage && displayItems.length > 0) {
      const lastItem = displayItems[displayItems.length - 1] as Record<string, unknown>;
      nextCursor = JSON.stringify({
        timestamp: lastItem[cursorConfig.timestampColumn],
        id: lastItem[cursorConfig.idColumn],
      });
    }

    return {
      items: displayItems as TSelect[],
      nextCursor,
      hasNextPage,
    };
  }

  async getById(id: string | number): Promise<TSelect | null> {
    const idColumn = this.columns["id"];
    if (!idColumn) return null;

    const [result] = await this.selectFrom().where(eq(idColumn, id)).limit(1);

    return (result as TSelect) ?? null;
  }

  async create(data: TInsert): Promise<TSelect> {
    const [result] = await this.db
      .insert(this.table)
      // @ts-expect-error - Drizzle generic type inference issue with PgTable
      .values(data)
      .returning();
    return result as TSelect;
  }

  async update(id: string | number, data: Partial<TInsert>): Promise<TSelect | null> {
    const idColumn = this.columns["id"];
    if (!idColumn) return null;

    // @ts-expect-error - Drizzle generic type inference issue with PgTable
    const [result] = await this.db
      .update(this.table)
      .set(data as Record<string, unknown>)
      .where(eq(idColumn, id))
      .returning();

    return (result as TSelect) ?? null;
  }

  async remove(id: string | number): Promise<TSelect | null> {
    const idColumn = this.columns["id"];
    if (!idColumn) return null;

    const [result] = await this.db.delete(this.table).where(eq(idColumn, id)).returning();

    return (result as TSelect) ?? null;
  }

  async count(where?: WhereClause): Promise<number> {
    const whereCondition = this.combineWhereConditions(where);

    const countQuery = this.db
      .select({ count: count() })
      // @ts-expect-error - Drizzle generic type inference issue with PgTable
      .from(this.table);

    const [{ count: total }] = whereCondition
      ? await countQuery.where(whereCondition)
      : await countQuery;

    return total;
  }
}

export function createQueryEngine<TTable extends PgTable>(
  db: DrizzleDB,
  table: TTable,
  options?: QueryEngineOptions,
) {
  return new QueryEngine(db, table, options);
}

export const listQueryParamsSchema = z.object({
  searchTerm: z.string().optional(),
  searchOn: z.array(z.string()).optional(),
  page: z.coerce.number().optional().default(1),
  perPage: z.coerce.number().optional().default(30),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
});
