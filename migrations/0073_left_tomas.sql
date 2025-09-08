CREATE TABLE IF NOT EXISTS "script_pipeline_locks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"script_id" text NOT NULL,
	"lock" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "script_phase_outputs" ALTER COLUMN "script_phase" SET DEFAULT 'research/facts';--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_pipeline_locks" ADD CONSTRAINT "script_pipeline_locks_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
