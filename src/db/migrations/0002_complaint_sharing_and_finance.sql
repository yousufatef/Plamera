ALTER TABLE "transactions" DROP CONSTRAINT "transactions_reverses_id_unique";--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "public_summary" text;--> statement-breakpoint
CREATE UNIQUE INDEX "transactions_active_reversal" ON "transactions" USING btree ("reverses_id") WHERE "transactions"."status" <> 'rejected';