import { Hono } from "hono";

const app = new Hono<{ Bindings: CloudflareBindings }>()
.get("/message", (c) => {
  return c.text("Hello Hono!");
});

export default app;
