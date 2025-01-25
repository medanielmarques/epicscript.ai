ALTER TABLE "script_questions" ADD COLUMN "question_number" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "script_questions" DROP COLUMN IF EXISTS "order";--> statement-breakpoint
ALTER TABLE "script_questions" DROP COLUMN IF EXISTS "title";--> statement-breakpoint
ALTER TABLE "script_questions" DROP COLUMN IF EXISTS "question";--> statement-breakpoint
ALTER TABLE "script_questions" DROP COLUMN IF EXISTS "answer";--> statement-breakpoint
ALTER TABLE "script_questions" DROP COLUMN IF EXISTS "suggestions";