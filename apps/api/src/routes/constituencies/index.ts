import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaCounties } from "@api/db/schema/counties";
import { adminGuard } from "@api/middleware/admin-guard";
import { KENYA_TOTALS } from "@api/constants/kenya";
import {
  buildPaginatedResponse,
  idParamSchema,
} from "@api/types/api.types";
import { constituencyListSchema } from "@api/types/constituency.types";
import { zValidator } from "@hono/zod-validator";
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AppEnv } from "@api/types/app.types";
import { Hono } from "hono";

const { geometry: _geo, ...constituencyListCols } = getTableColumns(kenyaConstituencies);

function buildFilters(params: { q?: string; countyCode?: number }): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    conditions.push(ilike(kenyaConstituencies.name, `%${params.q}%`));
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(kenyaCounties.code, params.countyCode));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export const constituenciesRoute = new Hono<AppEnv>()
  .get(
    "/",
    zValidator("query", constituencyListSchema),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode } = c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode });

      let dataQuery = db
        .select({
          ...constituencyListCols,
          county: kenyaCounties.name,
          countyCode: kenyaCounties.code,
        })
        .from(kenyaConstituencies)
        .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
        .orderBy(
          sortOrder === "desc"
            ? desc(kenyaConstituencies.name)
            : asc(kenyaConstituencies.name),
        )
        .limit(perPage)
        .offset(offset);

      if (where) {
        dataQuery = dataQuery.where(where) as typeof dataQuery;
      }

      const [items, total] = where
        ? await Promise.all([
            dataQuery,
            db
              .select({ total: count() })
              .from(kenyaConstituencies)
              .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
              .where(where)
              .then((r) => r[0].total),
          ])
        : [await dataQuery, KENYA_TOTALS.constituencies];

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get("/:id/nearby", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
    const centroid = sql`ST_Centroid(${kenyaConstituencies.geometry})`;

    const [primary] = await db
      .select({
        ...constituencyListCols,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
        distance: sql<number>`0`.as("distance"),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaConstituencies.geometry}, 0.001))`.as(
            "geojson",
          ),
        centroidLat: sql<number>`ST_Y(${centroid})`.as("centroid_lat"),
        centroidLng: sql<number>`ST_X(${centroid})`.as("centroid_lng"),
      })
      .from(kenyaConstituencies)
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .where(eq(kenyaConstituencies.id, id))
      .limit(1);

    if (!primary) {
      return c.json({ error: "Constituency not found" }, 404);
    }

    const point = sql`ST_SetSRID(ST_Point(${primary.centroidLng}, ${primary.centroidLat}), 4326)`;

    const neighbors = await db
      .select({
        ...constituencyListCols,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
        distance:
          sql<number>`ST_Distance(${kenyaConstituencies.geometry}::geography, ${point}::geography)`.as(
            "distance",
          ),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaConstituencies.geometry}, 0.001))`.as(
            "geojson",
          ),
      })
      .from(kenyaConstituencies)
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .where(sql`${kenyaConstituencies.id} != ${id}`)
      .orderBy(
        sql`ST_Distance(${kenyaConstituencies.geometry}::geography, ${point}::geography)`,
      )
      .limit(9);

    return c.json({ data: [primary, ...neighbors] });
  })
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const [item] = await db
      .select({
        ...constituencyListCols,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
      })
      .from(kenyaConstituencies)
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .where(eq(kenyaConstituencies.id, id))
      .limit(1);

    if (!item) {
      return c.json({ error: "Constituency not found" }, 404);
    }

    return c.json({ data: item });
  })
  .post("/", adminGuard, (c) => c.json(null))
  .put("/:id", adminGuard, (c) => c.json(null))
  .delete("/:id", adminGuard, (c) => c.json(null));
