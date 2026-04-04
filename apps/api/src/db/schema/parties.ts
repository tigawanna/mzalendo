import { pgTable, serial, text, integer, uniqueIndex } from "drizzle-orm/pg-core";

export const kenyaParties = pgTable(
  "kenya_parties",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
  },
  (t) => [uniqueIndex("kenya_parties_code_idx").on(t.code)],
);
