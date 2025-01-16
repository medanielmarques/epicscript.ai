ALTER TABLE "script_context" ADD COLUMN "writing_style" text;
ALTER TABLE "script_context" ADD COLUMN "summary" text;

CREATE TABLE IF NOT EXISTS "script_questions" (
  "id" text PRIMARY KEY NOT NULL,
  "script_id" text NOT NULL REFERENCES "scripts" ("id") ON DELETE CASCADE,
  "order" text NOT NULL,
  "title" text NOT NULL,
  "question" text NOT NULL,
  "answer" text,
  "suggestions" jsonb,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
); 