ALTER TABLE "script_phase_outputs" DROP CONSTRAINT "script_phase_outputs_script_id_scripts_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_phase_outputs" ADD CONSTRAINT "script_phase_outputs_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
