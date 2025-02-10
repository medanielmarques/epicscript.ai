ALTER TABLE "script_folders" ADD COLUMN "user_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "script_folders" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "script_folders" ADD COLUMN "updated_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "script_folders" ADD COLUMN "deleted_at" timestamp;