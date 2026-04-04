import { getD1Client } from "@api/db/d1/client";
import { counties } from "@api/db/d1/schema/index";
import { Hono } from "hono";

export const d1Route = new Hono<{ Bindings: CloudflareBindings }>()
.get("/", async(c) => {
  const db = getD1Client({ bindingName: c.env.mzalendo});
  const result = await db.select().from(counties);
  console.log(result);
  return c.json({ data: result });
})
.get("/mirgate`", async(c) => {
  const db = getD1Client({ bindingName: c.env.mzalendo});
  const result = await db.select().from(counties);
  console.log(result);
  return c.json({ data: result });
});

