ALTER TABLE "scripts" ADD COLUMN "is_sidebar_collapsed" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "scripts" DROP COLUMN IF EXISTS "is_left_sidebar_collapsed";--> statement-breakpoint
ALTER TABLE "scripts" DROP COLUMN IF EXISTS "is_right_sidebar_collapsed";