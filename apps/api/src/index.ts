import { Hono } from "hono";
import { cors } from "hono/cors";
import { envGuard } from "./env-variables";
import { rootRoute } from "./routes/root";
import { wardsRoute } from "./routes/wards";
import { d1Route } from "./routes/d1";

const app = new Hono<{ Bindings: CloudflareBindings }>()
  .use(
    cors({
      origin: (origin, c) => {
        const raw = String((c.env as CloudflareBindings).CORS_ORIGINS ?? "http://localhost:3040");
        const allowed = raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        return allowed.includes(origin) ? origin : allowed[0];
      },
      credentials: true,
      allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
      maxAge: 86400,
    }),
  )
  .use(envGuard)
  .route("/", rootRoute)
  .route("/api/wards", wardsRoute)
  .route("/api/d1", d1Route);
export default app;
