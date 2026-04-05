import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaParties } from "@api/db/schema/parties";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { partyListSchema } from "@api/types/party.types";
import { zValidator } from "@hono/zod-validator";
import { asc, count, desc, eq, ilike } from "drizzle-orm";
import { Hono } from "hono";

export const partiesRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(partyListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q } = c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const whereClause = q ? ilike(kenyaParties.name, `%${q}%`) : undefined;

      const countQuery = db.select({ total: count() }).from(kenyaParties);
      const [{ total }] = whereClause
        ? await countQuery.where(whereClause)
        : await countQuery;

      const dataQuery = db
        .select()
        .from(kenyaParties)
        .orderBy(sortOrder === "desc" ? desc(kenyaParties.name) : asc(kenyaParties.name))
        .limit(perPage)
        .offset(offset);

      const items = whereClause ? await dataQuery.where(whereClause) : await dataQuery;

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const [party] = await db
      .select()
      .from(kenyaParties)
      .where(eq(kenyaParties.id, id))
      .limit(1);

    if (!party) {
      return c.json({ error: "Party not found" }, 404);
    }

    return c.json({ data: party });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
