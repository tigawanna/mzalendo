import { getD1Client } from "@api/db/d1/client";
import { constituencies, counties } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { constituencyListSchema } from "@api/types/constituency.types";
import { zValidator } from "@hono/zod-validator";
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  like,
  type SQL,
} from "drizzle-orm";
import { Hono } from "hono";

const { geometry: _geo, ...constituencyListCols } =
  getTableColumns(constituencies);

function buildFilters(params: {
  q?: string;
  countyCode?: number;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(
      like(constituencies.constituencyName, `%${params.q}%`),
    );
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(constituencies.countyCode, params.countyCode));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export const constituenciesRoute = new Hono<{
  Bindings: CloudflareBindings;
}>()
  .get(
    "/",
    zValidator("query", querySchema(constituencyListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode } =
        c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode });

      const countQuery = db
        .select({ total: count() })
        .from(constituencies)
        .innerJoin(
          counties,
          eq(constituencies.countyCode, counties.countyCode),
        );

      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select({
          ...constituencyListCols,
          countyName: counties.countyName,
        })
        .from(constituencies)
        .innerJoin(
          counties,
          eq(constituencies.countyCode, counties.countyCode),
        )
        .orderBy(
          sortOrder === "desc"
            ? desc(constituencies.constituencyName)
            : asc(constituencies.constituencyName),
        )
        .limit(perPage)
        .offset(offset);

      const items = where ? await dataQuery.where(where) : await dataQuery;

      return c.json(
        buildPaginatedResponse({ items, page, perPage, totalItems: total }),
      );
    },
  )
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getD1Client(c.env.mzalendo);

    const [item] = await db
      .select({
        ...getTableColumns(constituencies),
        countyName: counties.countyName,
      })
      .from(constituencies)
      .innerJoin(counties, eq(constituencies.countyCode, counties.countyCode))
      .where(eq(constituencies.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "Constituency not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
