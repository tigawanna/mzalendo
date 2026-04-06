import { pgTable, serial, varchar, text, integer, index, uniqueIndex } from "drizzle-orm/pg-core";
import { multiPolygon } from "./shared.js";
import { kenyaConstituencies } from "./constituencies.js";

export const kenyaWards = pgTable(
  "kenya_wards",
  {
    id: serial("id").primaryKey(),
    wardCode: varchar("ward_code", { length: 10 }).notNull(),
    name: text("name").notNull(),
    constituencyId: integer("constituency_id")
      .notNull()
      .references(() => kenyaConstituencies.id),
    subCounty: text("sub_county"),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_wards_ward_code_idx").on(t.wardCode),
    index("kenya_wards_constituency_id_idx").on(t.constituencyId),
    index("kenya_wards_geometry_gix").using("gist", t.geometry),
  ],
);
