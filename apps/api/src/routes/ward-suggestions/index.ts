import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { getDrizzleInstance } from "@api/db/pg/client";
import { wardSuggestions } from "@api/db/schema/ward-suggestions";
import { kenyaWards } from "@api/db/schema/wards";
import { user } from "@api/db/schema/auth-schema";
import { authGuard, moderatorGuard } from "@api/middleware/auth-guard";
import { mergeWardSuggestion } from "@api/lib/ward-suggestion-merger";
import { buildPaginatedResponse } from "@api/types/api.types";
import {
  createWardSuggestionSchema,
  reviewWardSuggestionSchema,
  wardSuggestionListSchema,
  wardSuggestionIdSchema,
} from "@api/types/ward-suggestion.types";
import type { AppEnv } from "@api/types/app.types";

function getDb(env: CloudflareBindings) {
  return getDrizzleInstance({ dburl: env.DATABASE_URL, is_dev: env.IS_DEV === "true" });
}

export const wardSuggestionsRoute = new Hono<AppEnv>()
  .use(authGuard)

  .get(
    "/",
    zValidator("query", wardSuggestionListSchema),
    async (c) => {
      const db = getDb(c.env);
      const session = c.get("session");
      const { page, perPage, status, suggestionType } = c.req.valid("query");

      const conditions = [eq(wardSuggestions.submittedBy, session.user.id)];
      if (status) conditions.push(eq(wardSuggestions.status, status));
      if (suggestionType) conditions.push(eq(wardSuggestions.suggestionType, suggestionType));

      const where = and(...conditions);
      const offset = (page - 1) * perPage;

      const [items, [total]] = await Promise.all([
        db
          .select({
            id: wardSuggestions.id,
            suggestionType: wardSuggestions.suggestionType,
            status: wardSuggestions.status,
            wardId: wardSuggestions.wardId,
            currentName: wardSuggestions.currentName,
            proposedName: wardSuggestions.proposedName,
            reason: wardSuggestions.reason,
            createdAt: wardSuggestions.createdAt,
          })
          .from(wardSuggestions)
          .where(where)
          .orderBy(desc(wardSuggestions.createdAt))
          .limit(perPage)
          .offset(offset),
        db.select({ count: count() }).from(wardSuggestions).where(where),
      ]);

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total.count }));
    },
  )

  .get(
    "/pending",
    moderatorGuard,
    zValidator("query", wardSuggestionListSchema),
    async (c) => {
      const db = getDb(c.env);
      const { page, perPage, suggestionType } = c.req.valid("query");

      const conditions = [eq(wardSuggestions.status, "pending")];
      if (suggestionType) conditions.push(eq(wardSuggestions.suggestionType, suggestionType));

      const where = and(...conditions);
      const offset = (page - 1) * perPage;

      const [items, [total]] = await Promise.all([
        db
          .select({
            id: wardSuggestions.id,
            suggestionType: wardSuggestions.suggestionType,
            status: wardSuggestions.status,
            wardId: wardSuggestions.wardId,
            currentName: wardSuggestions.currentName,
            proposedName: wardSuggestions.proposedName,
            reason: wardSuggestions.reason,
            createdAt: wardSuggestions.createdAt,
            submitterName: user.name,
            submitterEmail: user.email,
          })
          .from(wardSuggestions)
          .leftJoin(user, eq(wardSuggestions.submittedBy, user.id))
          .where(where)
          .orderBy(desc(wardSuggestions.createdAt))
          .limit(perPage)
          .offset(offset),
        db.select({ count: count() }).from(wardSuggestions).where(where),
      ]);

      return c.json(buildPaginatedResponse({ items, page, perPage, totalItems: total.count }));
    },
  )

  .get(
    "/:id",
    zValidator("param", wardSuggestionIdSchema),
    async (c) => {
      const db = getDb(c.env);
      const { id } = c.req.valid("param");

      const [suggestion] = await db
        .select({
          id: wardSuggestions.id,
          suggestionType: wardSuggestions.suggestionType,
          status: wardSuggestions.status,
          wardId: wardSuggestions.wardId,
          currentName: wardSuggestions.currentName,
          proposedName: wardSuggestions.proposedName,
          proposedGeometry: wardSuggestions.proposedGeometry,
          proposedWardCode: wardSuggestions.proposedWardCode,
          proposedConstituencyId: wardSuggestions.proposedConstituencyId,
          reason: wardSuggestions.reason,
          reviewNote: wardSuggestions.reviewNote,
          createdAt: wardSuggestions.createdAt,
          reviewedAt: wardSuggestions.reviewedAt,
          submitterName: user.name,
          submitterEmail: user.email,
        })
        .from(wardSuggestions)
        .leftJoin(user, eq(wardSuggestions.submittedBy, user.id))
        .where(eq(wardSuggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Ward suggestion not found" }, 404);
      }

      return c.json(suggestion);
    },
  )

  .get(
    "/:id/geometry",
    zValidator("param", wardSuggestionIdSchema),
    async (c) => {
      const db = getDb(c.env);
      const { id } = c.req.valid("param");

      const [suggestion] = await db
        .select({
          wardId: wardSuggestions.wardId,
          proposedGeometry: wardSuggestions.proposedGeometry,
        })
        .from(wardSuggestions)
        .where(eq(wardSuggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Ward suggestion not found" }, 404);
      }

      let currentGeometry: string | null = null;
      if (suggestion.wardId) {
        const [ward] = await db
          .select({
            geometry: sql<string>`ST_AsGeoJSON(${kenyaWards.geometry})`,
          })
          .from(kenyaWards)
          .where(eq(kenyaWards.id, suggestion.wardId))
          .limit(1);

        currentGeometry = ward?.geometry ?? null;
      }

      return c.json({
        currentGeometry,
        proposedGeometry: suggestion.proposedGeometry,
      });
    },
  )

  .post(
    "/",
    zValidator("json", createWardSuggestionSchema),
    async (c) => {
      const db = getDb(c.env);
      const session = c.get("session");
      const body = c.req.valid("json");

      const [created] = await db
        .insert(wardSuggestions)
        .values({
          suggestionType: body.suggestionType,
          wardId: "wardId" in body ? body.wardId : undefined,
          currentName: "currentName" in body ? body.currentName : undefined,
          proposedName: "proposedName" in body ? body.proposedName : undefined,
          proposedGeometry: "proposedGeometry" in body ? body.proposedGeometry : undefined,
          proposedWardCode: "proposedWardCode" in body ? body.proposedWardCode : undefined,
          proposedConstituencyId:
            "proposedConstituencyId" in body ? body.proposedConstituencyId : undefined,
          reason: body.reason,
          submittedBy: session.user.id,
        })
        .returning({ id: wardSuggestions.id });

      return c.json({ id: created.id }, 201);
    },
  )

  .post(
    "/:id/review",
    moderatorGuard,
    zValidator("param", wardSuggestionIdSchema),
    zValidator("json", reviewWardSuggestionSchema),
    async (c) => {
      const db = getDb(c.env);
      const session = c.get("session");
      const { id } = c.req.valid("param");
      const { action, reviewNote } = c.req.valid("json");

      const [suggestion] = await db
        .select()
        .from(wardSuggestions)
        .where(eq(wardSuggestions.id, id))
        .limit(1);

      if (!suggestion) {
        return c.json({ error: "Ward suggestion not found" }, 404);
      }

      if (suggestion.status !== "pending") {
        return c.json({ error: "Suggestion has already been reviewed" }, 409);
      }

      const newStatus = action === "approve" ? "approved" : "rejected";

      await db
        .update(wardSuggestions)
        .set({
          status: newStatus,
          reviewNote: reviewNote ?? null,
          reviewedBy: session.user.id,
          reviewedAt: new Date(),
        })
        .where(eq(wardSuggestions.id, id));

      if (action === "approve") {
        await mergeWardSuggestion(db, { ...suggestion, status: newStatus });
      }

      return c.json({ status: newStatus });
    },
  );
