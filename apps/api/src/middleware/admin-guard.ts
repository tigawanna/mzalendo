import { createAuth } from "@api/lib/auth";
import type { AppEnv } from "@api/types/app.types";
import { createMiddleware } from "hono/factory";

const WRITE_ROLES = ["admin", "moderator"];

export const adminGuard = createMiddleware<AppEnv>(async (c) => {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized: sign in required" }, 401);
  }

  const role = session.user.role ?? "user";
  if (!WRITE_ROLES.includes(role)) {
    return c.json({ error: "Forbidden: insufficient permissions" }, 403);
  }
});
