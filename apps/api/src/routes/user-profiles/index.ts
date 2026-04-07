import { getDrizzleInstance } from "@api/db/pg/client";
import { userProfiles } from "@api/db/schema/user-profiles";
import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

const updateProfileSchema = z.object({
  wardId: z.number().int().positive().nullable().optional(),
  displayName: z.string().max(100).nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  preferredLanguage: z.enum(["en", "sw"]).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  interests: z.array(z.string().max(50)).max(20).nullable().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

async function requireSession(c: { env: AppEnv["Bindings"]; req: { raw: Request } }) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return null;
  return session;
}

export const userProfilesRoute = new Hono<AppEnv>()
  .get("/", async (c) => {
    const session = await requireSession(c);
    if (!session) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const db = getDrizzleInstance({
      dburl: c.env.DATABASE_URL,
      is_dev: c.env.IS_DEV === "true",
    });

    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, session.user.id))
      .limit(1);

    return c.json({ data: profile ?? null });
  })
  .put("/", zValidator("json", updateProfileSchema), async (c) => {
    const session = await requireSession(c);
    if (!session) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = c.req.valid("json");
    const db = getDrizzleInstance({
      dburl: c.env.DATABASE_URL,
      is_dev: c.env.IS_DEV === "true",
    });

    const [existing] = await db
      .select({ id: userProfiles.id })
      .from(userProfiles)
      .where(eq(userProfiles.userId, session.user.id))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(userProfiles)
        .set(body)
        .where(eq(userProfiles.userId, session.user.id))
        .returning();
      return c.json({ data: updated });
    }

    const [created] = await db
      .insert(userProfiles)
      .values({ userId: session.user.id, ...body })
      .returning();
    return c.json({ data: created }, 201);
  });
