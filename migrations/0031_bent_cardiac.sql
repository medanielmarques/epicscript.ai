ALTER TABLE "users" DROP CONSTRAINT "users_root_folder_id_folders_id_fk";
--> statement-breakpoint
ALTER TABLE "folders" DROP COLUMN IF EXISTS "is_root";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN IF EXISTS "root_folder_id";