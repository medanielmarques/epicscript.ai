import { sql } from "drizzle-orm"
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core"
import { customAlphabet } from "nanoid"

const alphabet = "abcdefghijklmnopqrstuvwxyz"
const nanoid = customAlphabet(alphabet, 12)

export const table = sqliteTable(
  "table",
  {
    id: text("id", { mode: "text" }).primaryKey().$default(nanoid),
    // supabase user id has length 36
    userId: text("user_id", { length: 36 }).notNull(),
    createdAt: int("created_at", { mode: "timestamp" })
      .default(sql`(unixepoch())`)
      .notNull(),
    updatedAt: int("updated_at", { mode: "timestamp" }).$onUpdate(
      () => new Date(),
    ),
  },
  (example) => ({
    // nameIndex: index("name_idx").on(example.name),
  }),
)
