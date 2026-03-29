import { Hono } from "hono";
import { envGuard } from "./env-variables";
import { rootRoute } from "./routes/root";
import { wardsRoute } from "./routes/wards";

const app = new Hono<{ Bindings: CloudflareBindings }>()
  .use(envGuard)
  .route("/", rootRoute)
  .route("/wards", wardsRoute);

export default app;
