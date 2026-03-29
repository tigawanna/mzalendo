import { Hono } from "hono";

export const rootRoute = new Hono().get("/", (c) => {
  return c.text("Hello World");
});
