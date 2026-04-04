import { getD1Client } from "@api/db/d1/client";
import { counties, governors, parties } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { governorListSchema } from "@api/types/governor.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, like, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  countyCode?: number;
  partyId?: number;
  active?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(like(governors.name, `%${params.q}%`));
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(governors.countyCode, params.countyCode));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(governors.partyId, params.partyId));
  }
  if (params.active !== undefined) {
    conditions.push(eq(governors.active, params.active));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: governors.id,
  name: governors.name,
  countyCode: governors.countyCode,
  partyId: governors.partyId,
  active: governors.active,
  countyName: counties.countyName,
  partyName: parties.name,
};

export const governorsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(governorListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode, partyId, active } =
        c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode, partyId, active });

      const countQuery = db
        .select({ total: count() })
        .from(governors)
        .innerJoin(counties, eq(governors.countyCode, counties.countyCode))
        .leftJoin(parties, eq(governors.partyId, parties.id));

      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(governors)
        .innerJoin(counties, eq(governors.countyCode, counties.countyCode))
        .leftJoin(parties, eq(governors.partyId, parties.id))
        .orderBy(
          sortOrder === "desc"
            ? desc(governors.name)
            : asc(governors.name),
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
      .select(listSelect)
      .from(governors)
      .innerJoin(counties, eq(governors.countyCode, counties.countyCode))
      .leftJoin(parties, eq(governors.partyId, parties.id))
      .where(eq(governors.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "Governor not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
