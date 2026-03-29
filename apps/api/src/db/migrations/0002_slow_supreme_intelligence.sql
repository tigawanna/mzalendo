CREATE UNIQUE INDEX "kenya_wards_ward_code_idx" ON "kenya_wards" USING btree ("ward_code");--> statement-breakpoint
CREATE INDEX "kenya_wards_county_code_idx" ON "kenya_wards" USING btree ("county_code");--> statement-breakpoint
CREATE INDEX "kenya_wards_constituency_code_idx" ON "kenya_wards" USING btree ("constituency_code");