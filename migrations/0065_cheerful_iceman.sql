ALTER TABLE "users" ADD COLUMN "paddle_customer_id" text;--> statement-breakpoint
ALTER TABLE "subscriptions" DROP COLUMN IF EXISTS "paddle_customer_id";