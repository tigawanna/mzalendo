import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaCounties } from "@api/db/schema/counties";
import { adminGuard } from "@api/middleware/admin-guard";
import { KENYA_TOTALS } from "@api/constants/kenya";
import {
  buildPaginatedResponse,
  idParamSchema,
} from "@api/types/api.types";
import { countyListSchema } from "@api/types/county.types";
import { zValidator } from "@hono/zod-validator";
import { asc, count, desc, eq, getTableColumns, ilike, sql } from "drizzle-orm";
import type { AppEnv } from "@api/types/app.types";
import { Hono } from "hono";

const { geometry: _geo, ...listColumns } = getTableColumns(kenyaCounties);

export const countiesRoute = new Hono<AppEnv>()
  .get("/", zValidator("query", countyListSchema), async (c) => {
    const { page, perPage, sortOrder, q } = c.req.valid("query");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
    const offset = (page - 1) * perPage;

    const whereClause = q ? ilike(kenyaCounties.name, `%${q}%`) : undefined;

    let dataQuery = db
      .select(listColumns)
      .from(kenyaCounties)
      .orderBy(sortOrder === "desc" ? desc(kenyaCounties.name) : asc(kenyaCounties.name))
      .limit(perPage)
      .offset(offset);

    if (whereClause) {
      dataQuery = dataQuery.where(whereClause) as typeof dataQuery;
    }

    const [items, total] = whereClause
      ? await Promise.all([
          dataQuery,
          db.select({ total: count() }).from(kenyaCounties).where(whereClause).then((r) => r[0].total),
        ])
      : [await dataQuery, KENYA_TOTALS.counties];

    return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
  })
  .get("/:id/nearby", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
    const centroid = sql`ST_Centroid(${kenyaCounties.geometry})`;

    const [primary] = await db
      .select({
        ...listColumns,
        distance: sql<number>`0`.as("distance"),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaCounties.geometry}, 0.001))`.as(
            "geojson",
          ),
        centroidLat: sql<number>`ST_Y(${centroid})`.as("centroid_lat"),
        centroidLng: sql<number>`ST_X(${centroid})`.as("centroid_lng"),
      })
      .from(kenyaCounties)
      .where(eq(kenyaCounties.id, id))
      .limit(1);

    if (!primary) {
      return c.json({ error: "County not found" }, 404);
    }

    const point = sql`ST_SetSRID(ST_Point(${primary.centroidLng}, ${primary.centroidLat}), 4326)`;

    const neighbors = await db
      .select({
        ...listColumns,
        distance:
          sql<number>`ST_Distance(${kenyaCounties.geometry}::geography, ${point}::geography)`.as(
            "distance",
          ),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaCounties.geometry}, 0.001))`.as(
            "geojson",
          ),
      })
      .from(kenyaCounties)
      .where(sql`${kenyaCounties.id} != ${id}`)
      .orderBy(sql`ST_Distance(${kenyaCounties.geometry}::geography, ${point}::geography)`)
      .limit(9);

    return c.json({ data: [primary, ...neighbors] });
  })
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const [county] = await db
      .select(listColumns)
      .from(kenyaCounties)
      .where(eq(kenyaCounties.id, id))
      .limit(1);

    if (!county) {
      return c.json({ error: "County not found" }, 404);
    }

    return c.json({ data: county });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
