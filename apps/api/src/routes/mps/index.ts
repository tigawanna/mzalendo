import { getD1Client } from "@api/db/d1/client";
import { constituencies, mps, parties } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { mpListSchema } from "@api/types/mp.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, like, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  constituencyCode?: number;
  partyId?: number;
  active?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(like(mps.name, `%${params.q}%`));
  }
  if (params.constituencyCode !== undefined) {
    conditions.push(eq(mps.constituencyCode, params.constituencyCode));
  }
  if (params.partyId !== undefined) {
    conditions.push(eq(mps.partyId, params.partyId));
  }
  if (params.active !== undefined) {
    conditions.push(eq(mps.active, params.active));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

const listSelect = {
  id: mps.id,
  name: mps.name,
  constituencyCode: mps.constituencyCode,
  partyId: mps.partyId,
  active: mps.active,
  constituencyName: constituencies.constituencyName,
  partyName: parties.name,
};

export const mpsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(mpListSchema)),
    async (c) => {
      const {
        page,
        perPage,
        sortOrder,
        q,
        constituencyCode,
        partyId,
        active,
      } = c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, constituencyCode, partyId, active });

      const countQuery = db
        .select({ total: count() })
        .from(mps)
        .innerJoin(
          constituencies,
          eq(mps.constituencyCode, constituencies.constituencyCode),
        )
        .leftJoin(parties, eq(mps.partyId, parties.id));

      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select(listSelect)
        .from(mps)
        .innerJoin(
          constituencies,
          eq(mps.constituencyCode, constituencies.constituencyCode),
        )
        .leftJoin(parties, eq(mps.partyId, parties.id))
        .orderBy(
          sortOrder === "desc" ? desc(mps.name) : asc(mps.name),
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
      .from(mps)
      .innerJoin(
        constituencies,
        eq(mps.constituencyCode, constituencies.constituencyCode),
      )
      .leftJoin(parties, eq(mps.partyId, parties.id))
      .where(eq(mps.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "MP not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
