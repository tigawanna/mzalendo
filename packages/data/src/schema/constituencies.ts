import { pgTable, serial, text, integer, index, uniqueIndex } from "drizzle-orm/pg-core";
import { multiPolygon } from "./shared.js";
import { kenyaCounties } from "./counties.js";

export const kenyaConstituencies = pgTable(
  "kenya_constituencies",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
    countyId: integer("county_id")
      .notNull()
      .references(() => kenyaCounties.id),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_constituencies_code_idx").on(t.code),
    index("kenya_constituencies_county_id_idx").on(t.countyId),
    index("kenya_constituencies_geometry_gix").using("gist", t.geometry),
  ],
);
