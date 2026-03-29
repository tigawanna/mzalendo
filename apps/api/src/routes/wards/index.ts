import { Hono } from "hono";
import { eq, ilike, sql, getTableColumns, type SQL } from "drizzle-orm";
import { kenyaWards } from "@api/db/schema";
import { getDrizzleInstance } from "@api/db/client/client";
import { createQueryEngine } from "@api/db/helpers/QueryEngine";
import type { WhereClause } from "@api/db/helpers/QueryEngine";
import { wardsQuerySchema, wardIdParamSchema, wardByLocationSchema } from "@api/types/ward.types";

const { geometry: _, ...wardColumns } = getTableColumns(kenyaWards);

function cleanQueryParams(raw: Record<string, string>) {
  return Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== ""));
}

function buildWardsWhereClause(filters: {
  ward_id?: number;
  county?: string;
  constituency?: string;
}): WhereClause | undefined {
  const conditions: (SQL | undefined)[] = [];

  if (filters.ward_id !== undefined) conditions.push(eq(kenyaWards.id, filters.ward_id));
  if (filters.county !== undefined) conditions.push(ilike(kenyaWards.county, filters.county));
  if (filters.constituency !== undefined)
    conditions.push(ilike(kenyaWards.constituency, filters.constituency));

  return conditions.length > 0 ? { conditions, operator: "and" } : undefined;
}

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/", async (c) => {
    const parsed = wardsQuerySchema.safeParse(cleanQueryParams(c.req.query()));
    if (!parsed.success) {
      return c.json({ error: "Invalid query parameters", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });
    const { ward_id, county, constituency, page, perPage, sortBy, sortOrder } = parsed.data;

    const engine = createQueryEngine(db, kenyaWards, { selectColumns: wardColumns });

    const result = await engine.listPaged({
      page,
      perPage,
      sortBy: sortBy as keyof typeof kenyaWards.$inferSelect & string,
      sortOrder,
      where: buildWardsWhereClause({ ward_id, county, constituency }),
    });

    return c.json(result);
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
