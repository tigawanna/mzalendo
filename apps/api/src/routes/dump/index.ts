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
import { Hono } from "hono";

const tables = {
  counties,
  constituencies,
  wards,
  parties,
  governors,
  mps,
  mcas,
} as const;

type TableName = keyof typeof tables;

const validTables = new Set<string>(Object.keys(tables));

export const dumpRoute = new Hono<{ Bindings: CloudflareBindings }>().get(
  "/:table",
  async (c) => {
    const table = c.req.param("table");

    if (!validTables.has(table)) {
      return c.json(
        { error: `Unknown table. Valid: ${[...validTables].join(", ")}` },
        400,
      );
    }

    const db = getD1Client(c.env.mzalendo);
    const items = await db.select().from(tables[table as TableName]);

    return c.json(items);
  },
);
