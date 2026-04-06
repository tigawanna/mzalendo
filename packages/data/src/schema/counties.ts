import { pgTable, serial, text, integer, index, uniqueIndex } from "drizzle-orm/pg-core";
import { multiPolygon } from "./shared.js";

export const kenyaCounties = pgTable(
  "kenya_counties",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_counties_code_idx").on(t.code),
    index("kenya_counties_geometry_gix").using("gist", t.geometry),
  ],
);
