import { getD1Client } from "@api/db/d1/client";
import { parties } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { partyListSchema } from "@api/types/party.types";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, desc, eq, like, type SQL } from "drizzle-orm";
import { Hono } from "hono";

function buildFilters(params: {
  q?: string;
  active?: boolean;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(like(parties.name, `%${params.q}%`));
  }
  if (params.active !== undefined) {
    conditions.push(eq(parties.active, params.active));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export const partiesRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(partyListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, active } = c.req.valid("query");
      const db = getD1Client(c.env.mzalendo);
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, active });

      const countQuery = db.select({ total: count() }).from(parties);
      const [{ total }] = where
        ? await countQuery.where(where)
        : await countQuery;

      const dataQuery = db
        .select()
        .from(parties)
        .orderBy(
          sortOrder === "desc" ? desc(parties.name) : asc(parties.name),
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

    const [party] = await db
      .select()
      .from(parties)
      .where(eq(parties.id, id))
      .limit(1);

    if (!party) {
      return c.json({ error: "Party not found" }, 404);
    }

    return c.json({ data: party });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
