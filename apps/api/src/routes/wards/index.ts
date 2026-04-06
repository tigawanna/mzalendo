import { getDrizzleInstance } from "@api/db/pg/client";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaCounties } from "@api/db/schema/counties";
import { kenyaWards } from "@api/db/schema/wards";
import { KENYA_TOTALS } from "@api/constants/kenya";
import {
  buildPaginatedResponse,
  idParamSchema,
} from "@api/types/api.types";
import {
  wardByLocationSchema,
  wardCursorSchema,
  wardListSchema,
} from "@api/types/ward.types";
import type { CursorPaginatedResponse } from "@api/types/api.types";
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
import type { AppEnv } from "@api/types/app.types";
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

export const wardsRoute = new Hono<AppEnv>()
  .get(
    "/",
    zValidator("query", wardListSchema),
    async (c) => {
      const { page, perPage, sortOrder, q, countyCode, constituencyCode } =
        c.req.valid("query");
      const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
      const offset = (page - 1) * perPage;
      const where = buildFilters({ q, countyCode, constituencyCode });

      let dataQ = wardsBaseQuery(db)
        .orderBy(sortOrder === "desc" ? desc(kenyaWards.name) : asc(kenyaWards.name))
        .limit(perPage)
        .offset(offset);

      if (where) {
        dataQ = dataQ.where(where) as typeof dataQ;
      }

      const [items, total] = where
        ? await Promise.all([
            dataQ,
            wardsCountQuery(db).where(where).then((r) => r[0].total),
          ])
        : [await dataQ, KENYA_TOTALS.wards];

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get("/paged", zValidator("query", wardCursorSchema), async (c) => {
    const {
      cursor, direction, limit, sortOrder, sortBy,
      q, countyCode, constituencyCode, lat, lng,
    } = c.req.valid("query");
    const db = getDrizzleInstance({ dburl: c.env.DATABASE_URL, is_dev: c.env.IS_DEV === "true" });
    const where = buildFilters({ q, countyCode, constituencyCode });

    const isDistanceSort = sortBy === "distance" && lat !== undefined && lng !== undefined;
    const point = isDistanceSort
      ? sql`ST_SetSRID(ST_Point(${lng}, ${lat}), 4326)`
      : undefined;
    const distanceExpr = point
      ? sql<number>`ST_Distance(${kenyaWards.geometry}::geography, ${point}::geography)`
      : undefined;

    let decoded: { id: number; v: string | number } | null = null;
    if (cursor) {
      try {
        decoded = JSON.parse(atob(cursor));
      } catch {
        return c.json({ error: "Invalid cursor" }, 400);
      }
    }

    const isBackward = direction === "backward";
    const effectiveAsc = (sortOrder === "asc") !== isBackward;
    const sortExpr = isDistanceSort && distanceExpr ? distanceExpr : kenyaWards.name;

    const cursorCondition = decoded
      ? effectiveAsc
        ? sql`(${sortExpr}, ${kenyaWards.id}) > (${decoded.v}, ${decoded.id})`
        : sql`(${sortExpr}, ${kenyaWards.id}) < (${decoded.v}, ${decoded.id})`
      : undefined;

    const allConditions = [where, cursorCondition].filter(Boolean) as SQL[];
    const combinedWhere = allConditions.length > 0 ? and(...allConditions) : undefined;

    const orderBy = effectiveAsc
      ? [asc(sortExpr), asc(kenyaWards.id)]
      : [desc(sortExpr), desc(kenyaWards.id)];

    const selectFields = {
      ...wardColumns,
      constituency: kenyaConstituencies.name,
      constituencyCode: kenyaConstituencies.code,
      county: kenyaCounties.name,
      countyCode: kenyaCounties.code,
      ...(distanceExpr ? { distance: distanceExpr.as("distance") } : {}),
    };

    let dataQ = db
      .select(selectFields)
      .from(kenyaWards)
      .innerJoin(kenyaConstituencies, eq(kenyaWards.constituencyId, kenyaConstituencies.id))
      .innerJoin(kenyaCounties, eq(kenyaConstituencies.countyId, kenyaCounties.id))
      .orderBy(...orderBy)
      .limit(limit + 1);

    if (combinedWhere) {
      dataQ = dataQ.where(combinedWhere) as typeof dataQ;
    }

    const [rows, totalItems] = where
      ? await Promise.all([
          dataQ,
          wardsCountQuery(db).where(where).then((r) => r[0].total),
        ])
      : [await dataQ, KENYA_TOTALS.wards];

    const hasOverflow = rows.length > limit;
    const sliced = hasOverflow ? rows.slice(0, limit) : rows;
    const items = isBackward ? sliced.reverse() : sliced;

    function encodeCursor(row: (typeof items)[number]) {
      const v = isDistanceSort ? (row as Record<string, unknown>).distance : row.name;
      return btoa(JSON.stringify({ id: row.id, v }));
    }

    const hasNext = isBackward ? !!decoded : hasOverflow;
    const hasPrev = isBackward ? hasOverflow : !!decoded;

    const first = items[0];
    const last = items[items.length - 1];

    return c.json({
      items,
      nextCursor: hasNext && last ? encodeCursor(last) : null,
      prevCursor: hasPrev && first ? encodeCursor(first) : null,
      hasNext,
      hasPrev,
      totalItems,
    } satisfies CursorPaginatedResponse<(typeof items)[number]>);
  })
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
