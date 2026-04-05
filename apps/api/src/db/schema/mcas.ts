import { pgTable, serial, text, integer, date, index } from "drizzle-orm/pg-core";
import { kenyaWards } from "./wards";
import { kenyaParties } from "./parties";

export const kenyaMCAs = pgTable(
  "kenya_mcas",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    wardId: integer("ward_id")
      .notNull()
      .references(() => kenyaWards.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_mcas_ward_id_idx").on(t.wardId),
    index("kenya_mcas_party_id_idx").on(t.partyId),
  ],
);
