ALTER TABLE "plan_periods" ALTER COLUMN "credits" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "plan_periods" ADD COLUMN "shorts_credits" integer;