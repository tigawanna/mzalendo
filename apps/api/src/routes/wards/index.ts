import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaCounties } from "@api/db/schema/counties";
import { kenyaWards } from "@api/db/schema/wards";
import {
  buildPaginatedResponse,
  idParamSchema,
  querySchema,
} from "@api/types/api.types";
import { wardByLocationSchema, wardListSchema } from "@api/types/ward.types";
import { zValidator } from "@hono/zod-validator";
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { Hono } from "hono";

const { geometry: _wGeom, ...wardColumns } = getTableColumns(kenyaWards);

function buildFilters(params: {
  q?: string;
  countyCode?: number;
  constituencyCode?: number;
}): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    const pattern = `%${params.q}%`;
    conditions.push(
      or(
        ilike(kenyaWards.name, pattern),
        ilike(kenyaCounties.name, pattern),
        ilike(kenyaConstituencies.name, pattern),
      )!,
    );
  }
  if (params.countyCode !== undefined) {
    conditions.push(eq(kenyaCounties.code, params.countyCode));
  }
  if (params.constituencyCode !== undefined) {
    conditions.push(eq(kenyaConstituencies.code, params.constituencyCode));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

function wardsBaseQuery(db: ReturnType<typeof getDrizzleInstance>) {
  return db
    .select({
      ...wardColumns,
      constituency: kenyaConstituencies.name,
      constituencyCode: kenyaConstituencies.code,
      county: kenyaCounties.name,
      countyCode: kenyaCounties.code,
    })
    .from(kenyaWards)
    .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
    .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id));
}

function wardsCountQuery(db: ReturnType<typeof getDrizzleInstance>) {
  return db
    .select({ total: count() })
    .from(kenyaWards)
    .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
    .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id));
}

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get(
    "/",
    zValidator("query", querySchema(wardListSchema)),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode, constituencyCode } =
        c.req.valid("query");
      console.log("query = ",{ page, perPage, sortOrder, q, countyCode, constituencyCode });
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode, constituencyCode });

      const countQ = wardsCountQuery(db);
      const [{ total }] = where ? await countQ.where(where) : await countQ;

      let dataQ = wardsBaseQuery(db)
        .orderBy(sortOrder === "desc" ? desc(kenyaWards.name) : asc(kenyaWards.name))
        .limit(perPage)
        .offset(offset);

      if (where) {
        dataQ = dataQ.where(where) as typeof dataQ;
      }

      const items = (await dataQ)
      .map((ward) => ({
        ...ward,
        page: page  
      }));

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get("/by-location", zValidator("query", wardByLocationSchema), async (c) => {
    const { lat, lng, limit } = c.req.valid("query");
    const point = sql`ST_SetSRID(ST_Point(${lng}, ${lat}), 4326)`;
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const wards = await db
      .select({
        ...wardColumns,
        constituency: kenyaConstituencies.name,
        constituencyCode: kenyaConstituencies.code,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
        distance:
          sql<number>`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`.as(
            "distance",
          ),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
            "geojson",
          ),
      })
      .from(kenyaWards)
      .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
      .limit(limit);

    if (wards.length === 0) {
      return c.json({ error: "No wards found near this location" }, 404);
    }

    return c.json({ data: wards });
  })
  .get("/:id/nearby", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
    const centroid = sql`ST_Centroid(${kenyaWards.geometry})`;

    const [primary] = await db
      .select({
        ...wardColumns,
        constituency: kenyaConstituencies.name,
        constituencyCode: kenyaConstituencies.code,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
        distance: sql<number>`0`.as("distance"),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
            "geojson",
          ),
        centroidLat: sql<number>`ST_Y(${centroid})`.as("centroid_lat"),
        centroidLng: sql<number>`ST_X(${centroid})`.as("centroid_lng"),
      })
      .from(kenyaWards)
      .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .where(eq(kenyaWards.id, id))
      .limit(1);

    if (!primary) {
      return c.json({ error: "Ward not found" }, 404);
    }

    const point = sql`ST_SetSRID(ST_Point(${primary.centroidLng}, ${primary.centroidLat}), 4326)`;

    const neighbors = await db
      .select({
        ...wardColumns,
        constituency: kenyaConstituencies.name,
        constituencyCode: kenyaConstituencies.code,
        county: kenyaCounties.name,
        countyCode: kenyaCounties.code,
        distance:
          sql<number>`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`.as(
            "distance",
          ),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
            "geojson",
          ),
      })
      .from(kenyaWards)
      .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .where(sql`${kenyaWards.id} != ${id}`)
      .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
      .limit(9);

    return c.json({ data: [primary, ...neighbors] });
  })
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });

    const [ward] = await wardsBaseQuery(db).where(eq(kenyaWards.id, id)).limit(1);

    if (!ward) {
      return c.json({ error: "Ward not found" }, 404);
    }

    return c.json({ data: ward });
  });
