import { getD1Client } from "@api/db/d1/client";
import { mcas, parties, wards } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { mcaListSchema } from "@api/types/mca.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, like, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  wardCode?: string;
  partyId?: number;
  active?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(like(mcas.name, `%${params.q}%`));
  }
  if (params.wardCode) {
    conditions.push(eq(mcas.wardCode, params.wardCode));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(mcas.partyId, params.partyId));
  }
  if (params.active !== undefined) {
    conditions.push(eq(mcas.active, params.active));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: mcas.id,
  name: mcas.name,
  wardCode: mcas.wardCode,
  partyId: mcas.partyId,
  active: mcas.active,
  wardName: wards.wardName,
  partyName: parties.name,
};

export const mcasRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(mcaListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, wardCode, partyId, active } =
        c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, wardCode, partyId, active });

      const countQuery = db
        .select({ total: count() })
        .from(mcas)
        .innerJoin(wards, eq(mcas.wardCode, wards.wardCode))
        .leftJoin(parties, eq(mcas.partyId, parties.id));

      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(mcas)
        .innerJoin(wards, eq(mcas.wardCode, wards.wardCode))
        .leftJoin(parties, eq(mcas.partyId, parties.id))
        .orderBy(
          sortOrder === "desc" ? desc(mcas.name) : asc(mcas.name),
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
      .from(mcas)
      .innerJoin(wards, eq(mcas.wardCode, wards.wardCode))
      .leftJoin(parties, eq(mcas.partyId, parties.id))
      .where(eq(mcas.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "MCA not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
