import { Hono } from "hono";
import { envGuard } from "./env";

const app = new Hono<{ Bindings: CloudflareBindings }>().use(envGuard).get("/message", (c) => {
  const databaseUrl = c.env.PG_DATABASE_URL;
  return c.text(`Hello Hono! ${databaseUrl}`);
});

export default app;
