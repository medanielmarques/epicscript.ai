CREATE TABLE IF NOT EXISTS "script_folders" (
	"script_id" text NOT NULL,
	"folder_id" text NOT NULL,
	CONSTRAINT "script_folders_script_id_folder_id_unique" UNIQUE("script_id","folder_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_folders" ADD CONSTRAINT "script_folders_script_id_scripts_id_fk" FOREIGN KEY ("script_id") REFERENCES "public"."scripts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "script_folders" ADD CONSTRAINT "script_folders_folder_id_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."folders"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
