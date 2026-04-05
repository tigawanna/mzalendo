import { pgTable, serial, text, integer, date, index } from "drizzle-orm/pg-core";
import { kenyaConstituencies } from "./constituencies";
import { kenyaParties } from "./parties";

export const kenyaMPs = pgTable(
  "kenya_mps",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    constituencyId: integer("constituency_id")
      .notNull()
      .references(() => kenyaConstituencies.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_mps_constituency_id_idx").on(t.constituencyId),
    index("kenya_mps_party_id_idx").on(t.partyId),
  ],
);
