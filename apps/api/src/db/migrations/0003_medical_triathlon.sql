CREATE TABLE "user_profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"ward_id" integer,
	"display_name" text,
	"bio" text,
	"preferred_language" text DEFAULT 'en',
	"visibility" text DEFAULT 'public' NOT NULL,
	"interests" jsonb,
	"extras" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_ward_id_kenya_wards_id_fk" FOREIGN KEY ("ward_id") REFERENCES "public"."kenya_wards"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "user_profiles_user_id_idx" ON "user_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_profiles_ward_id_idx" ON "user_profiles" USING btree ("ward_id");