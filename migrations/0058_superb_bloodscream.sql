CREATE INDEX IF NOT EXISTS "idx_chat_script_id" ON "chats" ("script_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_folder_user_id" ON "folders" ("user_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_rate_limit_user_id_endpoint_timestamp" ON "rate_limits" ("user_id","endpoint","timestamp");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_script_folder_user_id" ON "script_folders" ("script_id","folder_id","user_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_script_user_id" ON "scripts" ("user_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_script_user_id_status" ON "scripts" ("user_id","status");