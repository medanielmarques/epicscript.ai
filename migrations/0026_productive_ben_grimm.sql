ALTER TABLE "research_cards" DROP CONSTRAINT "research_cards_script_id_scripts_id_fk";
--> statement-breakpoint
ALTER TABLE "script_context" DROP CONSTRAINT "script_context_script_id_scripts_id_fk";
--> statement-breakpoint
ALTER TABLE "script_context_answers" DROP CONSTRAINT "script_context_answers_script_id_scripts_id_fk";
--> statement-breakpoint
ALTER TABLE "script_tags" DROP CONSTRAINT "script_tags_script_id_scripts_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "research_cards" ADD CONSTRAINT "research_cards_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_context" ADD CONSTRAINT "script_context_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_context_answers" ADD CONSTRAINT "script_context_answers_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_tags" ADD CONSTRAINT "script_tags_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
