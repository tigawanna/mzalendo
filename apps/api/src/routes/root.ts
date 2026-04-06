import type { AppEnv } from "@api/types/app.types";
import { Hono } from "hono";

export const rootRoute = new Hono<AppEnv>().get("/", (c) => {
  return c.text("Hello World");
});
