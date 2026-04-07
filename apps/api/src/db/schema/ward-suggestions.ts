import {
  pgTable,
  pgEnum,
  text,
  integer,
  varchar,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { kenyaWards } from "./wards";
import { kenyaConstituencies } from "./constituencies";
import { suggestionStatusEnum } from "./shared";

export const wardSuggestionTypeEnum = pgEnum("ward_suggestion_type", [
  "boundary_edit",
  "name_edit",
  "new_ward",
  "remove_ward",
]);

export const wardSuggestions = pgTable(
  "ward_suggestions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),

    suggestionType: wardSuggestionTypeEnum("suggestion_type").notNull(),
    status: suggestionStatusEnum("status").notNull().default("pending"),

    wardId: integer("ward_id").references(() => kenyaWards.id, {
      onDelete: "set null",
    }),

    currentName: text("current_name"),
    proposedName: text("proposed_name"),

    proposedGeometry: text("proposed_geometry"),

    proposedWardCode: varchar("proposed_ward_code", { length: 10 }),
    proposedConstituencyId: integer("proposed_constituency_id").references(
      () => kenyaConstituencies.id,
      { onDelete: "set null" },
    ),

    reason: text("reason").notNull(),
    reviewNote: text("review_note"),

    submittedBy: text("submitted_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    reviewedBy: text("reviewed_by").references(() => user.id, {
      onDelete: "set null",
    }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    reviewedAt: timestamp("reviewed_at"),
  },
  (t) => [
    index("ward_suggestions_ward_id_idx").on(t.wardId),
    index("ward_suggestions_status_idx").on(t.status),
    index("ward_suggestions_suggestion_type_idx").on(t.suggestionType),
    index("ward_suggestions_submitted_by_idx").on(t.submittedBy),
    index("ward_suggestions_reviewed_by_idx").on(t.reviewedBy),
    index("ward_suggestions_proposed_constituency_id_idx").on(t.proposedConstituencyId),
  ],
);
