import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaMCAs } from "@api/db/schema/mcas";
import { kenyaParties } from "@api/db/schema/parties";
import { kenyaWards } from "@api/db/schema/wards";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { mcaListSchema } from "@api/types/mca.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, ilike, isNull, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  wardId?: number;
  partyId?: number;
  current?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(ilike(kenyaMCAs.name, `%${params.q}%`));
  }
  if (params.wardId !== undefined) {
    conditions.push(eq(kenyaMCAs.wardId, params.wardId));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(kenyaMCAs.partyId, params.partyId));
  }
  if (params.current === true) {
    conditions.push(isNull(kenyaMCAs.toDate));
  } else if (params.current === false) {
    conditions.push(sql`${kenyaMCAs.toDate} IS NOT NULL`);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: kenyaMCAs.id,
  name: kenyaMCAs.name,
  wardId: kenyaMCAs.wardId,
  partyId: kenyaMCAs.partyId,
  fromDate: kenyaMCAs.fromDate,
  toDate: kenyaMCAs.toDate,
  ward: kenyaWards.name,
  wardCode: kenyaWards.wardCode,
  party: kenyaParties.name,
};

export const mcasRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(mcaListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, wardId, partyId, current } = c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, wardId, partyId, current });

      const countQuery = db
        .select({ total: count() })
        .from(kenyaMCAs)
        .innerJoin(kenyaWards, eq(kenyaMCAs.wardId, kenyaWards.id))
        .leftJoin(kenyaParties, eq(kenyaMCAs.partyId, kenyaParties.id));

      const [{ total }] = where ? await countQuery.where(where) : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(kenyaMCAs)
        .innerJoin(kenyaWards, eq(kenyaMCAs.wardId, kenyaWards.id))
        .leftJoin(kenyaParties, eq(kenyaMCAs.partyId, kenyaParties.id))
        .orderBy(sortOrder === "desc" ? desc(kenyaMCAs.name) : asc(kenyaMCAs.name))
        .limit(perPage)
        .offset(offset);

      const items = where ? await dataQuery.where(where) : await dataQuery;

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const [item] = await db
      .select(listSelect)
      .from(kenyaMCAs)
      .innerJoin(kenyaWards, eq(kenyaMCAs.wardId, kenyaWards.id))
      .leftJoin(kenyaParties, eq(kenyaMCAs.partyId, kenyaParties.id))
      .where(eq(kenyaMCAs.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "MCA not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
