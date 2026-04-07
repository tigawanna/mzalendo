import {
  pgTable,
  text,
  integer,
  timestamp,
  index,
  jsonb,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const suggestions = pgTable(
  "suggestions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    suggestionType: text("suggestion_type").notNull(),
    targetType: text("target_type").notNull(),
    targetId: integer("target_id"),
    status: text("status").notNull().default("pending"),
    submittedBy: text("submitted_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    reviewedBy: text("reviewed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    reason: text("reason").notNull(),
    reviewNote: text("review_note"),
    payload: jsonb("payload").notNull(),
    proposedGeometry: text("proposed_geometry"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    reviewedAt: timestamp("reviewed_at"),
  },
  (t) => [
    index("suggestions_submitted_by_idx").on(t.submittedBy),
    index("suggestions_reviewed_by_idx").on(t.reviewedBy),
    index("suggestions_status_idx").on(t.status),
    index("suggestions_target_type_target_id_idx").on(t.targetType, t.targetId),
    index("suggestions_suggestion_type_idx").on(t.suggestionType),
  ],
);
