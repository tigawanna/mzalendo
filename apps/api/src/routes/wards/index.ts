import { getDrizzleInstance } from "@api/db/client/client";
import type { WhereClause } from "@api/db/helpers/QueryEngine";
import { createQueryEngine } from "@api/db/helpers/QueryEngine";
import { kenyaWards } from "@api/db/schema";
import { wardByLocationSchema, wardIdParamSchema, wardsQuerySchema } from "@api/types/ward.types";
import { eq, getTableColumns, ilike, or, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";

const allWardClumns = getTableColumns(kenyaWards);
const { geometry: _, ...wardColumns } = allWardClumns;

function cleanQueryParams(raw: Record<string, string>) {
  return Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== ""));
}

function buildWardsWhereClause(filters: { ward_id?: number; q?: string }): WhereClause | undefined {
  const conditions: (SQL | undefined)[] = [];

  if (filters.ward_id !== undefined) conditions.push(eq(kenyaWards.id, filters.ward_id));

  if (filters.q !== undefined) {
    const pattern = `%${filters.q}%`;
    const keyword = or(
      ilike(kenyaWards.ward, pattern),
      ilike(kenyaWards.county, pattern),
      ilike(kenyaWards.constituency, pattern),
    );
    conditions.push(keyword);
  }

  return conditions.length > 0 ? { conditions, operator: "and" } : undefined;
}

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/", async (c) => {
    const parsed = wardsQuerySchema.safeParse(cleanQueryParams(c.req.query()));
    if (!parsed.success) {
      return c.json({ error: "Invalid query parameters", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });
    const { ward_id, q, page, perPage, sortBy, sortOrder } = parsed.data;

    const engine = createQueryEngine(db, kenyaWards, { selectColumns: allWardClumns });

    const result = await engine.listPaged({
      page,
      perPage,
      sortBy: sortBy as keyof typeof kenyaWards.$inferSelect & string,
      sortOrder,
      where: buildWardsWhereClause({ ward_id, q }),
    });

    const resultsWithPages = {
      ...result,
      items: result.items.map((item) => ({ ...item, page: result.page })),
    };

    return c.json(resultsWithPages);
  })
  .get("/by-location", async (c) => {
    const parsed = wardByLocationSchema.safeParse(cleanQueryParams(c.req.query()));
    if (!parsed.success) {
      return c.json({ error: "Invalid coordinates", issues: parsed.error.issues }, 400);
    }

    const { lat, lng, limit } = parsed.data;
    const point = sql`ST_SetSRID(ST_Point(${lng}, ${lat}), 4326)`;
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });

    const wards = await db
      .select({
        ...wardColumns,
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
      .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
      .limit(limit);

    if (wards.length === 0) {
      return c.json({ error: "No wards found near this location" }, 404);
    }

    return c.json({ data: wards });
  })
  .get("/:id/nearby", async (c) => {
    const parsed = wardIdParamSchema.safeParse({ id: c.req.param("id") });
    if (!parsed.success) {
      return c.json({ error: "Invalid ward ID", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });

    const centroid = sql`ST_Centroid(${kenyaWards.geometry})`;

    const [primary] = await db
      .select({
        ...wardColumns,
        distance: sql<number>`0`.as("distance"),
        geojson:
          sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${kenyaWards.geometry}, 0.001))`.as(
            "geojson",
          ),
        centroidLat: sql<number>`ST_Y(${centroid})`.as("centroid_lat"),
        centroidLng: sql<number>`ST_X(${centroid})`.as("centroid_lng"),
      })
      .from(kenyaWards)
      .where(eq(kenyaWards.id, parsed.data.id))
      .limit(1);

    if (!primary) {
      return c.json({ error: "Ward not found" }, 404);
    }

    const point = sql`ST_SetSRID(ST_Point(${primary.centroidLng}, ${primary.centroidLat}), 4326)`;

    const neighbors = await db
      .select({
        ...wardColumns,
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
      .where(sql`${kenyaWards.id} != ${parsed.data.id}`)
      .orderBy(sql`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`)
      .limit(9);

    return c.json({ data: [primary, ...neighbors] });
  })
  .get("/:id", async (c) => {
    const parsed = wardIdParamSchema.safeParse({ id: c.req.param("id") });
    if (!parsed.success) {
      return c.json({ error: "Invalid ward ID", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });
    const engine = createQueryEngine(db, kenyaWards, { selectColumns: wardColumns });

    const ward = await engine.getById(parsed.data.id);
    if (!ward) {
      return c.json({ error: "Ward not found" }, 404);
    }

    return c.json({ data: ward });
  });
