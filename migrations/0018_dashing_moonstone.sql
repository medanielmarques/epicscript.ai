CREATE TABLE IF NOT EXISTS "script_context_answers" (
	"id" text PRIMARY KEY NOT NULL,
	"script_id" text NOT NULL,
	"question_number" integer NOT NULL,
	"answer" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
DROP TABLE "script_questions";--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_context_answers" ADD CONSTRAINT "script_context_answers_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
