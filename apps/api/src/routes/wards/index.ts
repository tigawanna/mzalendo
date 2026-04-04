import { getDrizzleInstance } from "@api/db/client/client";
import { kenyaWards } from "@api/db/schema/wards";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaCounties } from "@api/db/schema/counties";
import { wardByLocationSchema, wardIdParamSchema, wardsQuerySchema } from "@api/types/ward.types";
import { asc, count, desc, eq, getTableColumns, ilike, or, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";

const { geometry: _wGeom, ...wardColumns } = getTableColumns(kenyaWards);
const { geometry: _cGeom, ...constituencyColumns } = getTableColumns(kenyaConstituencies);
const { geometry: _coGeom, ...countyColumns } = getTableColumns(kenyaCounties);

function cleanQueryParams(raw: Record<string, string>) {
  return Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== ""));
}

function buildWardsWhereClause(filters: { ward_id?: number; q?: string }): SQL | undefined {
  const conditions: (SQL | undefined)[] = [];

  if (filters.ward_id !== undefined) conditions.push(eq(kenyaWards.id, filters.ward_id));

  if (filters.q !== undefined) {
    const pattern = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(kenyaWards.name, pattern),
        ilike(kenyaCounties.name, pattern),
        ilike(kenyaConstituencies.name, pattern),
      ),
    );
  }

  if (conditions.length === 0) return undefined;

  const valid = conditions.filter((c): c is SQL => c !== undefined);
  return valid.length === 1 ? valid[0] : sql`${valid[0]} AND ${valid[1]}`;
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

const sortColumnMap: Record<string, typeof kenyaWards.name> = {
  name: kenyaWards.name,
  wardCode: kenyaWards.wardCode,
  constituency: kenyaConstituencies.name,
  county: kenyaCounties.name,
};

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/", async (c) => {
    const parsed = wardsQuerySchema.safeParse(cleanQueryParams(c.req.query()));
    if (!parsed.success) {
      return c.json({ error: "Invalid query parameters", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });
    const { ward_id, q, page, perPage, sortBy, sortOrder } = parsed.data;

    const whereCondition = buildWardsWhereClause({ ward_id, q });
    const sortColumn = sortColumnMap[sortBy ?? "name"] ?? kenyaWards.name;
    const orderFn = sortOrder === "desc" ? desc : asc;

    const countQ = wardsCountQuery(db);
    const [{ total: totalItems }] = whereCondition
      ? await countQ.where(whereCondition)
      : await countQ;

    const offset = (page - 1) * perPage;
    let dataQ = wardsBaseQuery(db).orderBy(orderFn(sortColumn)).limit(perPage).offset(offset);

    if (whereCondition) {
      dataQ = dataQ.where(whereCondition) as typeof dataQ;
    }

    const items = await dataQ;

    return c.json({
      items: items.map((item) => ({ ...item, page })),
      page,
      perPage,
      totalItems,
      totalPages: Math.ceil(totalItems / perPage),
      status: "success",
    });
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
      .where(eq(kenyaWards.id, parsed.data.id))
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

    const [ward] = await wardsBaseQuery(db).where(eq(kenyaWards.id, parsed.data.id)).limit(1);

    if (!ward) {
      return c.json({ error: "Ward not found" }, 404);
    }

    return c.json({ data: ward });
  });
