import { customType } from "drizzle-orm/pg-core";
import { serial, varchar } from "drizzle-orm/pg-core";
import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { index, uniqueIndex } from "drizzle-orm/pg-core";

const multiPolygon = customType<{ data: string }>({
  dataType() {
    return "geometry(MultiPolygon, 4326)";
  },
});

export const kenyaWards = pgTable(
  "kenya_wards",
  {
    id: serial("id").primaryKey(),
    wardCode: varchar("ward_code", { length: 10 }).notNull(),
    ward: text("ward").notNull(),
    county: text("county").notNull(),
    countyCode: integer("county_code").notNull(),
    subCounty: text("sub_county"),
    constituency: text("constituency").notNull(),
    constituencyCode: integer("constituency_code").notNull(),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_wards_ward_code_idx").on(t.wardCode),
    index("kenya_wards_county_code_idx").on(t.countyCode),
    index("kenya_wards_constituency_code_idx").on(t.constituencyCode),
    index("kenya_wards_geometry_gix").using("gist", t.geometry),
  ],
);
