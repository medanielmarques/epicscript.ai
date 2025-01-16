import { boolean, json, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { customAlphabet } from "nanoid"

const alphabet = "abcdefghijklmnopqrstuvwxyz"
const nanoid = (defaultLength = 12) => customAlphabet(alphabet, defaultLength)

export const scripts = pgTable("scripts", {
  id: text("id").primaryKey().$default(nanoid()),
  userId: text("user_id").notNull(),
  title: text("title"),
  content: json("content"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
})

export const researchCards = pgTable("research_cards", {
  id: text("id").primaryKey().$default(nanoid(17)),
  userId: text("user_id").notNull(),
  scriptId: text("script_id")
    .notNull()
    .references(() => scripts.id),
  content: json("content").notNull(),
  paragraphId: text("paragraph_id"),
  analyzedParagraph: text("analyzed_paragraph"),
  isCollapsed: boolean("is_collapsed").notNull().default(false),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
  paragraphHash: text("paragraph_hash"),
})

export const rateLimits = pgTable("rate_limits", {
  id: text("id").primaryKey().$default(nanoid()),
  userId: text("user_id").notNull(),
  endpoint: text("endpoint").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
})

export const scriptContext = pgTable("script_context", {
  id: text("id").primaryKey().$default(nanoid()),
  scriptId: text("script_id")
    .notNull()
    .references(() => scripts.id, { onDelete: "cascade" }),
  instructions: text("instructions"),
  category: text("category"),
  writingStyle: text("writing_style"),
  summary: text("summary"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const scriptQuestions = pgTable("script_questions", {
  id: text("id").primaryKey().$default(nanoid()),
  scriptId: text("script_id")
    .notNull()
    .references(() => scripts.id, { onDelete: "cascade" }),
  order: text("order").notNull(),
  title: text("title").notNull(),
  question: text("question").notNull(),
  answer: text("answer"),
  suggestions: json("suggestions"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

// export type Card = typeof cards.$inferSelect
