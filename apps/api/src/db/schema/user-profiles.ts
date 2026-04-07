import { pgTable, text, timestamp, integer, index, uniqueIndex, jsonb } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { kenyaWards } from "./wards";

export const userProfiles = pgTable(
  "user_profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    wardId: integer("ward_id").references(() => kenyaWards.id, {
      onDelete: "set null",
    }),
    displayName: text("display_name"),
    bio: text("bio"),
    preferredLanguage: text("preferred_language").default("en"),
    visibility: text("visibility").default("public").notNull(),
    interests: jsonb("interests"),
    extras: jsonb("extras"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    uniqueIndex("user_profiles_user_id_idx").on(t.userId),
    index("user_profiles_ward_id_idx").on(t.wardId),
  ],
);
