CREATE TABLE IF NOT EXISTS "script_context" (
	"id" text PRIMARY KEY NOT NULL,
	"script_id" text NOT NULL,
	"instructions" text,
	"category" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_context" ADD CONSTRAINT "script_context_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
