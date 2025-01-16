ALTER TABLE "script_context" DROP CONSTRAINT "script_context_script_id_scripts_id_fk";
--> statement-breakpoint
ALTER TABLE "script_questions" DROP CONSTRAINT "script_questions_script_id_scripts_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_context" ADD CONSTRAINT "script_context_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_questions" ADD CONSTRAINT "script_questions_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
