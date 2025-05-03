ALTER TABLE "folders" DROP CONSTRAINT "folders_parent_id_folders_id_fk";
--> statement-breakpoint
ALTER TABLE "folders" DROP COLUMN IF EXISTS "parent_id";