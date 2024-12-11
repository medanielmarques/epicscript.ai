ALTER TABLE "research_cards" ADD COLUMN "paragraph_id" text;--> statement-breakpoint
ALTER TABLE "research_cards" ADD COLUMN "is_collapsed" boolean DEFAULT false NOT NULL;