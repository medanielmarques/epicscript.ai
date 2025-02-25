DO $$ BEGIN
 CREATE TYPE "public"."message_type" AS ENUM('summary', 'research');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TYPE "message_role" ADD VALUE 'system';--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "type" "message_type" DEFAULT 'summary' NOT NULL;