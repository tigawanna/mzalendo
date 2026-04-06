import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { getMigrations } from "better-auth/db/migration";
import { Hono } from "hono";

export const authRoute = new Hono<AppEnv>()
  .post("/migrate", async (c) => {
    const secret = c.req.header("x-migration-secret");
    if (secret !== c.env.BETTER_AUTH_SECRET) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const auth = createAuth(c.env);
    const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(
      auth.options,
    );

    if (toBeCreated.length === 0 && toBeAdded.length === 0) {
      return c.json({ message: "Database is up to date", tables: [], columns: [] });
    }

    await runMigrations();

    return c.json({
      message: "Migration complete",
      tablesCreated: toBeCreated.map((t) => t.table),
      columnsAdded: toBeAdded.map((a) =>
        `${a.table}.${Object.keys(a.fields).join(", ")}`,
      ),
    });
  })
  .on(["POST", "GET"], "/*", async (c) => {
    const auth = createAuth(c.env);
    return auth.handler(c.req.raw);
  });
