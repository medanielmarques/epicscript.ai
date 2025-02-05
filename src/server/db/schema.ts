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
const nanoid = (defaultLength = 12) => customAlphabet(alphabet, defaultLength)

export const scriptStatusEnum = pgEnum("script_status", [
  "draft",
  "reviewed",
  "finished",
  "recorded",
  "edited",
  "published",
])

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  rootFolderId: text("root_folder_id").references(() => folders.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const folders = pgTable("folders", {
  id: text("id").primaryKey().$default(nanoid()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  parentId: text("parent_id").references((): PgColumn => folders.id),
  isRoot: boolean("is_root").default(false),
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
    folderId: text("folder_id")
      .notNull()
      .references(() => folders.id),
  },
  (table) => {
    return {
      pk: unique().on(table.scriptId, table.folderId),
    }
  },
)

export const scriptTags = pgTable(
  "script_tags",
  {
    scriptId: text("script_id")
      .notNull()
      .references(() => scripts.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
  },
  (table) => {
    return {
      pk: unique().on(table.scriptId, table.tag),
    }
  },
)

export const scripts = pgTable("scripts", {
  id: text("id").primaryKey().$default(nanoid()),
  userId: text("user_id").notNull(),
  title: text("title"),
  content: json("content"),
  status: scriptStatusEnum("status").default("draft"),
  isLeftSidebarCollapsed: boolean("is_left_sidebar_collapsed").default(false),
  isRightSidebarCollapsed: boolean("is_right_sidebar_collapsed").default(false),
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
    .references(() => scripts.id, { onDelete: "cascade" }),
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
