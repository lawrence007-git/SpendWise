DROP INDEX "accounts_one_primary_per_owner_uq";--> statement-breakpoint
ALTER TABLE "accounts" DROP COLUMN "is_primary";