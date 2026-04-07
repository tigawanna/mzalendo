import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { createMiddleware } from "hono/factory";

export const authGuard = createMiddleware<AppEnv>(async (c, next) => {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized: sign in required" }, 401);
  }

  c.set("session", session as AppEnv["Variables"]["session"]);
  await next();
});

const MODERATOR_ROLES = ["admin", "moderator"];

export const moderatorGuard = createMiddleware<AppEnv>(async (c, next) => {
  const session = c.get("session");

  if (!session) {
    return c.json({ error: "Unauthorized: sign in required" }, 401);
  }

  const role = session.user.role ?? "user";
  if (!MODERATOR_ROLES.includes(role)) {
    return c.json({ error: "Forbidden: insufficient permissions" }, 403);
  }

  await next();
});
