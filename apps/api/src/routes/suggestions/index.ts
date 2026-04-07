import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { getDrizzleInstance } from "@api/db/pg/client";
import { suggestions } from "@api/db/schema/suggestions";
import { user } from "@api/db/schema/auth-schema";
import { kenyaCounties } from "@api/db/schema/counties";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaWards } from "@api/db/schema/wards";
import { authGuard, moderatorGuard } from "@api/middleware/auth-guard";
import { mergeSuggestion } from "@api/lib/suggestion-merger";
import { buildPaginatedResponse } from "@api/types/api.types";
import {
  createSuggestionSchema,
  reviewSuggestionSchema,
  suggestionListSchema,
  suggestionIdSchema,
} from "@api/types/suggestion.types";
import type { AppEnv } from "@api/types/app.types";
import type { SuggestionType, TargetType } from "@repo/isomorphic/suggestion-types";

function getDb(env: CloudflareBindings) {
  return getDrizzleInstance({ dburl: env.DATABASE_URL, is_dev: env.IS_DEV === "true" });
}

export const suggestionsRoute = new Hono<AppEnv>()
  .use(authGuard)
  .get(
    "/",
    zValidator("query", suggestionListSchema),
    async (c) => {
      const session = c.get("session");
      const { page, perPage, status, suggestionType, targetType } = c.req.valid("query");
      const db = getDb(c.env);
      const offset = (page - 1) * perPage;

      const conditions = [eq(suggestions.submittedBy, session.user.id)];
      if (status) conditions.push(eq(suggestions.status, status));
      if (suggestionType) conditions.push(eq(suggestions.suggestionType, suggestionType));
      if (targetType) conditions.push(eq(suggestions.targetType, targetType));

      const where = and(...conditions);

      const [items, [{ total }]] = await Promise.all([
        db
          .select({
            id: suggestions.id,
            suggestionType: suggestions.suggestionType,
            targetType: suggestions.targetType,
            targetId: suggestions.targetId,
            status: suggestions.status,
            reason: suggestions.reason,
            payload: suggestions.payload,
            reviewNote: suggestions.reviewNote,
            createdAt: suggestions.createdAt,
            reviewedAt: suggestions.reviewedAt,
          })
          .from(suggestions)
          .where(where)
          .orderBy(desc(suggestions.createdAt))
          .limit(perPage)
          .offset(offset),
        db.select({ total: count() }).from(suggestions).where(where),
      ]);

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get(
    "/pending",
    moderatorGuard,
    zValidator("query", suggestionListSchema),
    async (c) => {
      const { page, perPage, suggestionType, targetType } = c.req.valid("query");
      const db = getDb(c.env);
      const offset = (page - 1) * perPage;

      const conditions = [eq(suggestions.status, "pending")];
      if (suggestionType) conditions.push(eq(suggestions.suggestionType, suggestionType));
      if (targetType) conditions.push(eq(suggestions.targetType, targetType));

      const where = and(...conditions);

      const [items, [{ total }]] = await Promise.all([
        db
          .select({
            id: suggestions.id,
            suggestionType: suggestions.suggestionType,
            targetType: suggestions.targetType,
            targetId: suggestions.targetId,
            status: suggestions.status,
            reason: suggestions.reason,
            payload: suggestions.payload,
            createdAt: suggestions.createdAt,
            submittedBy: suggestions.submittedBy,
            submitterName: user.name,
            submitterImage: user.image,
          })
          .from(suggestions)
          .innerJoin(user, eq(suggestions.submittedBy, user.id))
          .where(where)
          .orderBy(desc(suggestions.createdAt))
          .limit(perPage)
          .offset(offset),
        db.select({ total: count() }).from(suggestions).where(where),
      ]);

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total }));
    },
  )
  .get(
    "/:id/geometry",
    zValidator("param", suggestionIdSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const session = c.get("session");
      const db = getDb(c.env);

      const [suggestion] = await db
        .select()
        .from(suggestions)
        .where(eq(suggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Suggestion not found" }, 404);
      }

      const role = session.user.role ?? "user";
      const isModerator = role === "admin" || role === "moderator";
      if (suggestion.submittedBy !== session.user.id && !isModerator) {
        return c.json({ error: "Forbidden" }, 403);
      }

      if (suggestion.suggestionType !== "boundary_edit" && suggestion.suggestionType !== "new_entity") {
        return c.json({ error: "This suggestion does not have geometry data" }, 400);
      }

      let currentGeojson: string | null = null;

      if (suggestion.targetId) {
        const targetType = suggestion.targetType as TargetType;
        const tableMap = {
          county: kenyaCounties,
          constituency: kenyaConstituencies,
          ward: kenyaWards,
        } as const;

        const table = tableMap[targetType as keyof typeof tableMap];
        if (table) {
          const [row] = await db
            .select({
              geojson: sql<string>`ST_AsGeoJSON(ST_SimplifyPreserveTopology(${table.geometry}, 0.0005))`,
            })
            .from(table)
            .where(eq(table.id, suggestion.targetId))
            .limit(1);

          currentGeojson = row?.geojson ?? null;
        }
      }

      return c.json({
        data: {
          currentGeometry: currentGeojson,
          proposedGeometry: suggestion.proposedGeometry,
        },
      });
    },
  )
  .get(
    "/:id",
    zValidator("param", suggestionIdSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const session = c.get("session");
      const db = getDb(c.env);

      const [suggestion] = await db
        .select({
          id: suggestions.id,
          suggestionType: suggestions.suggestionType,
          targetType: suggestions.targetType,
          targetId: suggestions.targetId,
          status: suggestions.status,
          submittedBy: suggestions.submittedBy,
          reviewedBy: suggestions.reviewedBy,
          reason: suggestions.reason,
          reviewNote: suggestions.reviewNote,
          payload: suggestions.payload,
          proposedGeometry: suggestions.proposedGeometry,
          createdAt: suggestions.createdAt,
          updatedAt: suggestions.updatedAt,
          reviewedAt: suggestions.reviewedAt,
          submitterName: user.name,
          submitterImage: user.image,
        })
        .from(suggestions)
        .innerJoin(user, eq(suggestions.submittedBy, user.id))
        .where(eq(suggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Suggestion not found" }, 404);
      }

      const role = session.user.role ?? "user";
      const isModerator = role === "admin" || role === "moderator";
      if (suggestion.submittedBy !== session.user.id && !isModerator) {
        return c.json({ error: "Forbidden" }, 403);
      }

      return c.json({ data: suggestion });
    },
  )
  .post(
    "/",
    zValidator("json", createSuggestionSchema),
    async (c) => {
      const session = c.get("session");
      const body = c.req.valid("json");
      const db = getDb(c.env);

      const [created] = await db
        .insert(suggestions)
        .values({
          suggestionType: body.suggestionType,
          targetType: body.targetType,
          targetId: body.targetId,
          reason: body.reason,
          payload: body.payload,
          proposedGeometry: body.proposedGeometry ?? null,
          submittedBy: session.user.id,
        })
        .returning({
          id: suggestions.id,
          suggestionType: suggestions.suggestionType,
          targetType: suggestions.targetType,
          status: suggestions.status,
          createdAt: suggestions.createdAt,
        });

      return c.json({ data: created }, 201);
    },
  )
  .post(
    "/:id/review",
    moderatorGuard,
    zValidator("param", suggestionIdSchema),
    zValidator("json", reviewSuggestionSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const { action, reviewNote } = c.req.valid("json");
      const session = c.get("session");
      const db = getDb(c.env);

      const [suggestion] = await db
        .select()
        .from(suggestions)
        .where(eq(suggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Suggestion not found" }, 404);
      }

      if (suggestion.status !== "pending") {
        return c.json({ error: "Suggestion has already been reviewed" }, 400);
      }

      const newStatus = action === "approve" ? "approved" : "rejected";

      if (action === "approve") {
        await mergeSuggestion({
          db,
          suggestionType: suggestion.suggestionType as SuggestionType,
          targetType: suggestion.targetType as TargetType,
          targetId: suggestion.targetId,
          payload: suggestion.payload as Record<string, unknown>,
          proposedGeometry: suggestion.proposedGeometry,
        });
      }

      const [updated] = await db
        .update(suggestions)
        .set({
          status: newStatus,
          reviewedBy: session.user.id,
          reviewNote: reviewNote ?? null,
          reviewedAt: new Date(),
        })
        .where(eq(suggestions.id, id))
        .returning({
          id: suggestions.id,
          status: suggestions.status,
          reviewedBy: suggestions.reviewedBy,
          reviewedAt: suggestions.reviewedAt,
        });

      return c.json({ data: updated });
    },
  );
