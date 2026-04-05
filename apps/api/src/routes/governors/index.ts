import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaCounties } from "@api/db/schema/counties";
import { kenyaGovernors } from "@api/db/schema/governors";
import { kenyaParties } from "@api/db/schema/parties";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { governorListSchema } from "@api/types/governor.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, ilike, isNull, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  countyCode?: number;
  partyId?: number;
  current?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(ilike(kenyaGovernors.name, `%${params.q}%`));
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(kenyaCounties.code, params.countyCode));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(kenyaGovernors.partyId, params.partyId));
  }
  if (params.current === true) {
    conditions.push(isNull(kenyaGovernors.toDate));
  } else if (params.current === false) {
    conditions.push(sql`${kenyaGovernors.toDate} IS NOT NULL`);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: kenyaGovernors.id,
  name: kenyaGovernors.name,
  countyId: kenyaGovernors.countyId,
  partyId: kenyaGovernors.partyId,
  fromDate: kenyaGovernors.fromDate,
  toDate: kenyaGovernors.toDate,
  county: kenyaCounties.name,
  countyCode: kenyaCounties.code,
  party: kenyaParties.name,
};

export const governorsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(governorListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode, partyId, current } = c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode, partyId, current });

      const countQuery = db
        .select({ total: count() })
        .from(kenyaGovernors)
        .innerJoin(kenyaCounties, eq(kenyaGovernors.countyId, kenyaCounties.id))
        .leftJoin(kenyaParties, eq(kenyaGovernors.partyId, kenyaParties.id));

      const [{ total }] = where ? await countQuery.where(where) : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(kenyaGovernors)
        .innerJoin(kenyaCounties, eq(kenyaGovernors.countyId, kenyaCounties.id))
        .leftJoin(kenyaParties, eq(kenyaGovernors.partyId, kenyaParties.id))
        .orderBy(
          sortOrder === "desc" ? desc(kenyaGovernors.name) : asc(kenyaGovernors.name),
        )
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
      .from(kenyaGovernors)
      .innerJoin(kenyaCounties, eq(kenyaGovernors.countyId, kenyaCounties.id))
      .leftJoin(kenyaParties, eq(kenyaGovernors.partyId, kenyaParties.id))
      .where(eq(kenyaGovernors.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "Governor not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
