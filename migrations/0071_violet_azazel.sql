ALTER TABLE "subscription_history" ALTER COLUMN "status_at_cancel" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "subscription_history" ALTER COLUMN "status_at_cancel" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "subscription_history" ALTER COLUMN "was_resubscription" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "subscription_history" ALTER COLUMN "was_resubscription" DROP NOT NULL;