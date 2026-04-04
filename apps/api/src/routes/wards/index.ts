import { getD1Client } from "@api/db/d1/client";
import { constituencies, counties, wards } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { wardListSchema } from "@api/types/ward.types";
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

const { geometry: _geo, ...wardListCols } = getTableColumns(wards);

function buildFilters(params: {
  q?: string;
  countyCode?: number;
  constituencyCode?: number;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(like(wards.wardName, `%${params.q}%`));
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(wards.countyCode, params.countyCode));
  }
  if (params.constituencyCode !== undefined) {
    conditions.push(eq(wards.constituencyCode, params.constituencyCode));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(wardListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode, constituencyCode } =
        c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode, constituencyCode });

      const countQuery = db
        .select({ total: count() })
        .from(wards)
        .innerJoin(
          constituencies,
          eq(wards.constituencyCode, constituencies.constituencyCode),
        )
        .innerJoin(counties, eq(wards.countyCode, counties.countyCode));

      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select({
          ...wardListCols,
          constituencyName: constituencies.constituencyName,
          countyName: counties.countyName,
        })
        .from(wards)
        .innerJoin(
          constituencies,
          eq(wards.constituencyCode, constituencies.constituencyCode),
        )
        .innerJoin(counties, eq(wards.countyCode, counties.countyCode))
        .orderBy(
          sortOrder === "desc"
            ? desc(wards.wardName)
            : asc(wards.wardName),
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
        ...getTableColumns(wards),
        constituencyName: constituencies.constituencyName,
        countyName: counties.countyName,
      })
      .from(wards)
      .innerJoin(
        constituencies,
        eq(wards.constituencyCode, constituencies.constituencyCode),
      )
      .innerJoin(counties, eq(wards.countyCode, counties.countyCode))
      .where(eq(wards.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "Ward not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
