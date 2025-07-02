ALTER TABLE "messages" ALTER COLUMN "role" SET DATA TYPE message_role USING role::text::message_role;--> statement-breakpoint
ALTER TABLE "scripts" ALTER COLUMN "status" SET DATA TYPE script_status USING status::text::script_status;--> statement-breakpoint
ALTER TABLE "scripts" ALTER COLUMN "status" SET NOT NULL;