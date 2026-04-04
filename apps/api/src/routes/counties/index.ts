import { getD1Client } from "@api/db/d1/client";
import { counties } from "@api/db/d1/schema";
import { adminGuard } from "@api/middleware/admin-guard";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { countyListSchema } from "@api/types/county.types";
import { zValidator } from "@hono/zod-validator";
import { asc, count, desc, eq, getTableColumns, like } from "drizzle-orm";
import { Hono } from "hono";

const { geometry: _geo, ...listColumns } = getTableColumns(counties);

export const countiesRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/", zValidator("query", querySchema(countyListSchema)), async (c) => {
    const { page, perPage, sortOrder, q } = c.req.valid("query");
    const db = getD1Client(c.env.mzalendo);
    const offset = (page - 1) * perPage;

    const whereClause = q
      ? like(counties.countyName, `%${q}%`)
      : undefined;

    const [{ total }] = whereClause
      ? await db.select({ total: count() }).from(counties).where(whereClause)
      : await db.select({ total: count() }).from(counties);

    const baseQuery = db
      .select(listColumns)
      .from(counties)
      .orderBy(
        sortOrder === "desc"
          ? desc(counties.countyName)
          : asc(counties.countyName),
      )
      .limit(perPage)
      .offset(offset);

    const items = whereClause
      ? await baseQuery.where(whereClause)
      : await baseQuery;

    return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
  })
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getD1Client(c.env.mzalendo);

    const [county] = await db
      .select()
      .from(counties)
      .where(eq(counties.id, id))
      .limit(1);

    if (!county) {
      return c.json({ error: "County not found" }, 404);
    }

    return c.json({ data: county });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
