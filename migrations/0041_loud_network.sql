ALTER TABLE "chats" ADD COLUMN "ai_context_summary" text;--> statement-breakpoint
ALTER TABLE "chats" ADD COLUMN "user_topics_summary" json;--> statement-breakpoint
ALTER TABLE "chats" ADD COLUMN "messages_since_last_summary" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN IF EXISTS "type";