DROP INDEX IF EXISTS "idx_ledger_user_id_created_at";--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_ledger_user_id" ON "credit_ledger" ("user_id");