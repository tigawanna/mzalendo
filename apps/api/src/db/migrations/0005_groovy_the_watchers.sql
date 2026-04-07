CREATE TYPE "public"."suggestion_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."ward_suggestion_type" AS ENUM('boundary_edit', 'name_edit', 'new_ward', 'remove_ward');--> statement-breakpoint
CREATE TABLE "ward_suggestions" (
	"id" text PRIMARY KEY NOT NULL,
	"suggestion_type" "ward_suggestion_type" NOT NULL,
	"status" "suggestion_status" DEFAULT 'pending' NOT NULL,
	"ward_id" integer,
	"current_name" text,
	"proposed_name" text,
	"proposed_geometry" text,
	"proposed_ward_code" varchar(10),
	"proposed_constituency_id" integer,
	"reason" text NOT NULL,
	"review_note" text,
	"submitted_by" text NOT NULL,
	"reviewed_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"reviewed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "ward_suggestions" ADD CONSTRAINT "ward_suggestions_ward_id_kenya_wards_id_fk" FOREIGN KEY ("ward_id") REFERENCES "public"."kenya_wards"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ward_suggestions" ADD CONSTRAINT "ward_suggestions_proposed_constituency_id_kenya_constituencies_id_fk" FOREIGN KEY ("proposed_constituency_id") REFERENCES "public"."kenya_constituencies"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ward_suggestions" ADD CONSTRAINT "ward_suggestions_submitted_by_user_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ward_suggestions" ADD CONSTRAINT "ward_suggestions_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ward_suggestions_ward_id_idx" ON "ward_suggestions" USING btree ("ward_id");--> statement-breakpoint
CREATE INDEX "ward_suggestions_status_idx" ON "ward_suggestions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ward_suggestions_suggestion_type_idx" ON "ward_suggestions" USING btree ("suggestion_type");--> statement-breakpoint
CREATE INDEX "ward_suggestions_submitted_by_idx" ON "ward_suggestions" USING btree ("submitted_by");--> statement-breakpoint
CREATE INDEX "ward_suggestions_reviewed_by_idx" ON "ward_suggestions" USING btree ("reviewed_by");--> statement-breakpoint
CREATE INDEX "ward_suggestions_proposed_constituency_id_idx" ON "ward_suggestions" USING btree ("proposed_constituency_id");