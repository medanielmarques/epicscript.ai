import {
  boolean,
  integer,
  json,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core"
import type { PgColumn } from "drizzle-orm/pg-core"
import { customAlphabet } from "nanoid"

const alphabet = "abcdefghijklmnopqrstuvwxyz"
const nanoid = (defaultLength = 20) => customAlphabet(alphabet, defaultLength)

export const scriptStatusEnum = pgEnum("script_status", [
  "draft",
  "reviewed",
  "finished",
  "recorded",
  "edited",
  "published",
])

export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"])

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const folders = pgTable("folders", {
  id: text("id").primaryKey().$default(nanoid(12)),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  parentId: text("parent_id").references((): PgColumn => folders.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
})

export const scriptFolders = pgTable(
  "script_folders",
  {
    scriptId: text("script_id").references(() => scripts.id, {
      onDelete: "cascade",
    }),
    folderId: text("folder_id").references(() => folders.id),
    userId: text("user_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => {
    return {
      pk: unique().on(table.scriptId, table.folderId),
    }
  },
)

export const scripts = pgTable("scripts", {
  id: text("id").primaryKey().$default(nanoid(12)),
  userId: text("user_id").notNull(),
  title: text("title"),
  content: json("content"),
  status: scriptStatusEnum("status").default("draft"),
  isSidebarCollapsed: boolean("is_sidebar_collapsed").default(false),
  isPublic: boolean("is_public").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
})

export const rateLimits = pgTable("rate_limits", {
  id: text("id").primaryKey().$default(nanoid()),
  userId: text("user_id").notNull(),
  endpoint: text("endpoint").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
})

export const scriptContext = pgTable(
  "script_context",
  {
    id: text("id").primaryKey().$default(nanoid()),
    scriptId: text("script_id")
      .notNull()
      .references(() => scripts.id, { onDelete: "cascade" }),
    userId: text("user_id"),
    instructions: text("instructions"),
    category: text("category"),
    writingStyle: text("writing_style"),
    summary: text("summary"),
    showQuestions: boolean("show_questions").default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      scriptIdUnique: unique().on(table.scriptId),
    }
  },
)

export const scriptContextAnswers = pgTable(
  "script_context_answers",
  {
    id: text("id").primaryKey().$default(nanoid()),
    scriptId: text("script_id")
      .notNull()
      .references(() => scripts.id, { onDelete: "cascade" }),
    userId: text("user_id"),
    questionNumber: integer("question_number").notNull(),
    answer: text("answer").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      scriptIdQuestionNumberUnique: unique().on(
        table.scriptId,
        table.questionNumber,
      ),
    }
  },
)

export const chats = pgTable("chats", {
  id: text("id").primaryKey().$default(nanoid()),
  scriptId: text("script_id").notNull(),
  title: text("title").notNull(),
  aiContextSummary: text("ai_context_summary"),
  userTopicsSummary: json("user_topics_summary"),
  messagesSinceLastSummary: integer("messages_since_last_summary")
    .default(0)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const messages = pgTable("messages", {
  id: text("id").primaryKey().$default(nanoid()),
  chatId: text("chat_id")
    .notNull()
    .references(() => chats.id, { onDelete: "cascade" }),
  role: messageRoleEnum("role").notNull(),
  content: text("content").notNull(),
  context: json("context"), // Optional context like script content, paragraph, etc
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const productionNotes = pgTable("production_notes", {
  id: text("id").primaryKey().$default(nanoid()),
  scriptId: text("script_id")
    .unique()
    .notNull()
    .references(() => scripts.id, { onDelete: "cascade" }),
  content: json("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})
