CREATE TABLE "suggestions" (
	"id" text PRIMARY KEY NOT NULL,
	"suggestion_type" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" integer,
	"status" text DEFAULT 'pending' NOT NULL,
	"submitted_by" text NOT NULL,
	"reviewed_by" text,
	"reason" text NOT NULL,
	"review_note" text,
	"payload" jsonb NOT NULL,
	"proposed_geometry" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"reviewed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_submitted_by_user_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "suggestions_submitted_by_idx" ON "suggestions" USING btree ("submitted_by");--> statement-breakpoint
CREATE INDEX "suggestions_reviewed_by_idx" ON "suggestions" USING btree ("reviewed_by");--> statement-breakpoint
CREATE INDEX "suggestions_status_idx" ON "suggestions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "suggestions_target_type_target_id_idx" ON "suggestions" USING btree ("target_type","target_id");--> statement-breakpoint
CREATE INDEX "suggestions_suggestion_type_idx" ON "suggestions" USING btree ("suggestion_type");