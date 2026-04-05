import { pgTable, serial, text, integer, date, index } from "drizzle-orm/pg-core";
import { kenyaCounties } from "./counties";
import { kenyaParties } from "./parties";

export const kenyaGovernors = pgTable(
  "kenya_governors",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    countyId: integer("county_id")
      .notNull()
      .references(() => kenyaCounties.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_governors_county_id_idx").on(t.countyId),
    index("kenya_governors_party_id_idx").on(t.partyId),
  ],
);
