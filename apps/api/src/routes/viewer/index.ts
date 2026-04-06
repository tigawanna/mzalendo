import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { Hono } from "hono";

export const viewerRoute = new Hono<AppEnv>().get(
  "/",
  async (c) => {
    const auth = createAuth(c.env);
    console.log("server side headers = ", c.req.raw.headers);
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });
    console.log("server side session = ", session);
    if (!session) {
      return c.json({ error: "Unauthorized", user: null, session: null }, 401);
    }

    return c.json({
      user: session.user,
      session: session.session,
    });
  },
);
