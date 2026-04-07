import { initLogger } from "evlog";
import { evlog } from "evlog/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { envGuard } from "./env-variables";
import { authRoute } from "./routes/auth";
import { constituenciesRoute } from "./routes/constituencies";
import { countiesRoute } from "./routes/counties";
import { governorsRoute } from "./routes/governors";
import { mcasRoute } from "./routes/mcas";
import { mpsRoute } from "./routes/mps";
import { partiesRoute } from "./routes/parties";
import { rootRoute } from "./routes/root";
import { viewerRoute } from "./routes/viewer";
import { suggestionsRoute } from "./routes/suggestions";
import { wardSuggestionsRoute } from "./routes/ward-suggestions";
import { userProfilesRoute } from "./routes/user-profiles";
import { wardsRoute } from "./routes/wards";
import type { AppEnv } from "./types/app.types";

initLogger({
  env: {
    service: "mzalendo-api",
  },
});

const app = new Hono<AppEnv>()
  .use(
    cors({
      origin: (origin, c) => {
        const raw = String(
          (c.env as CloudflareBindings).CORS_ORIGINS ?? "http://localhost:3040",
        );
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
  .use(evlog())
  .route("/", rootRoute)
  .route("/api/auth", authRoute)
  .route("/api/viewer", viewerRoute)
  .route("/api/counties", countiesRoute)
  .route("/api/constituencies", constituenciesRoute)
  .route("/api/wards", wardsRoute)
  .route("/api/parties", partiesRoute)
  .route("/api/governors", governorsRoute)
  .route("/api/mps", mpsRoute)
  .route("/api/mcas", mcasRoute)
  .route("/api/user-profiles", userProfilesRoute)
  .route("/api/suggestions", suggestionsRoute)
  .route("/api/ward-suggestions", wardSuggestionsRoute);

export default app;
