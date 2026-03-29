import { Hono } from "hono";
import { eq, and, ilike, sql, getTableColumns } from "drizzle-orm";
import { kenyaWards } from "@api/db/schema";
import { getDrizzleInstance } from "@api/db/client/client";
import { wardsQuerySchema, wardIdParamSchema } from "@api/types/ward.types";

const { geometry: _, ...wardColumns } = getTableColumns(kenyaWards);

function cleanQueryParams(raw: Record<string, string>) {
  return Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== ""));
}

export const wardsRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/", async (c) => {
    const parsed = wardsQuerySchema.safeParse(cleanQueryParams(c.req.query()));
    if (!parsed.success) {
      return c.json({ error: "Invalid query parameters", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });
    const { ward_id, county, constituency } = parsed.data;

    const conditions = [];
    if (ward_id !== undefined) conditions.push(eq(kenyaWards.id, ward_id));
    if (county !== undefined) conditions.push(ilike(kenyaWards.county, county));
    if (constituency !== undefined) conditions.push(ilike(kenyaWards.constituency, constituency));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const wards = await db.select(wardColumns).from(kenyaWards).where(whereClause);

    return c.json({ data: wards });
  })
  .get("/by-ip", async (c) => {
    const cf = c.req.raw.cf;
    if (!cf?.latitude || !cf?.longitude) {
      return c.json({ error: "Could not determine location from IP address" }, 422);
    }

    const lat = Number(cf.latitude);
    const lon = Number(cf.longitude);
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return c.json({ error: "Invalid geolocation coordinates" }, 422);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });

    const [ward] = await db
      .select(wardColumns)
      .from(kenyaWards)
      .where(sql`ST_Contains(${kenyaWards.geometry}, ST_SetSRID(ST_Point(${lon}, ${lat}), 4326))`)
      .limit(1);

    if (!ward) {
      return c.json({ error: "No ward found for this location" }, 404);
    }

    return c.json({ data: ward });
  })
  .get("/:id", async (c) => {
    const parsed = wardIdParamSchema.safeParse({ id: c.req.param("id") });
    if (!parsed.success) {
      return c.json({ error: "Invalid ward ID", issues: parsed.error.issues }, 400);
    }

    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV });

    const [ward] = await db
      .select(wardColumns)
      .from(kenyaWards)
      .where(eq(kenyaWards.id, parsed.data.id))
      .limit(1);

    if (!ward) {
      return c.json({ error: "Ward not found" }, 404);
    }

    return c.json({ data: ward });
  });
