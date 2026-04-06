import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { Hono } from "hono";

export const viewerRoute = new Hono<AppEnv>().get(
  "/",
  async (c) => {
    const auth = createAuth(c.env);
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });

    if (!session) {
      return c.json({ error: "Unauthorized", user: null, session: null }, 401);
    }

    return c.json({
      user: session.user,
      session: session.session,
    });
  },
);
