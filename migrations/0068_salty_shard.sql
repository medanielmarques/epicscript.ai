ALTER TABLE "subscriptions" ADD COLUMN "last_plan_change_at" timestamp;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "next_plan_period_id" uuid;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_next_plan_period_id_plan_periods_id_fk" FOREIGN KEY ("next_plan_period_id") REFERENCES "public"."plan_periods"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
