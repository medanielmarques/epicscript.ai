import { sql } from "drizzle-orm"
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core"
import { customAlphabet } from "nanoid"

const alphabet = "abcdefghijklmnopqrstuvwxyz"
const nanoid = (defaultLength = 12) => customAlphabet(alphabet, defaultLength)

export const scripts = sqliteTable("scripts", {
  id: text("id", { mode: "text" }).primaryKey().$default(nanoid()),
  userId: text("user_id", { length: 36 }).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: int("created_at", { mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
  updatedAt: int("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
  deletedAt: int("deleted_at", { mode: "timestamp" }),
})

export const researchCards = sqliteTable("research_cards", {
  id: text("id", { mode: "text" }).primaryKey().$default(nanoid(17)),
  scriptId: text("script_id")
    .notNull()
    .references(() => scripts.id),
  content: text("content").notNull(), // The text that triggered this card
  analysis: text("analysis").notNull(), // Store the OpenAI response as JSON
  createdAt: int("created_at", { mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
  updatedAt: int("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
  deletedAt: int("deleted_at", { mode: "timestamp" }),
})
