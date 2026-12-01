ALTER TABLE "accounts" ADD COLUMN "last4" varchar(4);--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "is_primary" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_one_primary_per_owner_uq" ON "accounts" USING btree ("owner_id") WHERE "accounts"."is_primary" = true;