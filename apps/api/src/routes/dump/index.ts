import { getD1Client } from "@api/db/d1/client";
import {
  constituencies,
  counties,
  governors,
  mcas,
  mps,
  parties,
  wards,
} from "@api/db/d1/schema";
import { eq, getTableColumns } from "drizzle-orm";
import { Hono } from "hono";

export const dumpRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/counties", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(counties));
  })
  .get("/constituencies", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(constituencies));
  })
  .get("/wards", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(
      await db
        .select({
          ...getTableColumns(wards),
          countyName: counties.countyName,
          constituencyName: constituencies.constituencyName,
        })
        .from(wards)
        .innerJoin(
          constituencies,
          eq(wards.constituencyCode, constituencies.constituencyCode),
        )
        .innerJoin(counties, eq(wards.countyCode, counties.countyCode)),
    );
  })
  .get("/parties", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(parties));
  })
  .get("/governors", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(governors));
  })
  .get("/mps", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(mps));
  })
  .get("/mcas", async (c) => {
    const db = getD1Client(c.env.mzalendo);
    return c.json(await db.select().from(mcas));
  });
