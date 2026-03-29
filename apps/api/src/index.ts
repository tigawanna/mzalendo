import { Hono } from "hono";
import { envGuard } from "./env-variables";

const app = new Hono<{ Bindings: CloudflareBindings }>()
.use(envGuard)
.get("/message", (c) => {
  const databaseUrl = c.env.DATABASE_URL;
  return c.text(`Hello Hono! ${databaseUrl}`);
});

export default app;
