CREATE TABLE IF NOT EXISTS "script_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"script_id" text NOT NULL,
	"order" text NOT NULL,
	"title" text NOT NULL,
	"question" text NOT NULL,
	"answer" text,
	"suggestions" json,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "script_context" ADD COLUMN "writing_style" text;--> statement-breakpoint
ALTER TABLE "script_context" ADD COLUMN "summary" text;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_questions" ADD CONSTRAINT "script_questions_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
