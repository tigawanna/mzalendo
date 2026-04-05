import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaMPs } from "@api/db/schema/mps";
import { kenyaParties } from "@api/db/schema/parties";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { mpListSchema } from "@api/types/mp.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, ilike, isNull, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  constituencyCode?: number;
  partyId?: number;
  current?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(ilike(kenyaMPs.name, `%${params.q}%`));
  }
  if (params.constituencyCode !== undefined) {
    conditions.push(eq(kenyaConstituencies.code, params.constituencyCode));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(kenyaMPs.partyId, params.partyId));
  }
  if (params.current === true) {
    conditions.push(isNull(kenyaMPs.toDate));
  } else if (params.current === false) {
    conditions.push(sql`${kenyaMPs.toDate} IS NOT NULL`);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: kenyaMPs.id,
  name: kenyaMPs.name,
  constituencyId: kenyaMPs.constituencyId,
  partyId: kenyaMPs.partyId,
  fromDate: kenyaMPs.fromDate,
  toDate: kenyaMPs.toDate,
  constituency: kenyaConstituencies.name,
  constituencyCode: kenyaConstituencies.code,
  party: kenyaParties.name,
};

export const mpsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(mpListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, constituencyCode, partyId, current } =
        c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, constituencyCode, partyId, current });

      const countQuery = db
        .select({ total: count() })
        .from(kenyaMPs)
        .innerJoin(
          kenyaConstituencies,
          eq(kenyaMPs.constituencyId, kenyaConstituencies.id),
        )
        .leftJoin(kenyaParties, eq(kenyaMPs.partyId, kenyaParties.id));

      const [{ total }] = where ? await countQuery.where(where) : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(kenyaMPs)
        .innerJoin(
          kenyaConstituencies,
          eq(kenyaMPs.constituencyId, kenyaConstituencies.id),
        )
        .leftJoin(kenyaParties, eq(kenyaMPs.partyId, kenyaParties.id))
        .orderBy(sortOrder === "desc" ? desc(kenyaMPs.name) : asc(kenyaMPs.name))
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
      .from(kenyaMPs)
      .innerJoin(
        kenyaConstituencies,
        eq(kenyaMPs.constituencyId, kenyaConstituencies.id),
      )
      .leftJoin(kenyaParties, eq(kenyaMPs.partyId, kenyaParties.id))
      .where(eq(kenyaMPs.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "MP not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
