import { relations } from "drizzle-orm"
import {
  boolean,
  index,
  integer,
  json,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core"
import { customAlphabet } from "nanoid"

const alphabet = "abcdefghijklmnopqrstuvwxyz"
const nanoid = (defaultLength = 20) => customAlphabet(alphabet, defaultLength)

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  paddleCustomerId: text("paddle_customer_id"),
  email: text("email").notNull(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const folders = pgTable(
  "folders",
  {
    id: text("id").primaryKey().$default(nanoid(12)),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => {
    return {
      idxFolderUserId: index("idx_folder_user_id").on(table.userId),
    }
  },
)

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
      idxScriptFolderUserId: index("idx_script_folder_user_id").on(
        table.scriptId,
        table.folderId,
        table.userId,
      ),
    }
  },
)

export const scriptFoldersRelations = relations(scriptFolders, ({ one }) => ({
  script: one(scripts, {
    fields: [scriptFolders.scriptId],
    references: [scripts.id],
  }),
  folder: one(folders, {
    fields: [scriptFolders.folderId],
    references: [folders.id],
  }),
}))

export const scripts = pgTable(
  "scripts",
  {
    id: text("id").primaryKey().$default(nanoid(12)),
    userId: text("user_id").notNull(),
    title: text("title"),
    content: json("content"),
    status: pgEnum("script_status", [
      "draft",
      "reviewed",
      "finished",
      "recorded",
      "edited",
    ])("status")
      .default("draft")
      .notNull(),
    isSidebarCollapsed: boolean("is_sidebar_collapsed").default(false),
    isPublic: boolean("is_public").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => {
    return {
      idxScriptUserId: index("idx_script_user_id").on(table.userId),
      idxScriptUserIdStatus: index("idx_script_user_id_status").on(
        table.userId,
        table.status,
      ),
    }
  },
)

export const rateLimits = pgTable(
  "rate_limits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    endpoint: text("endpoint").notNull(),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
  },
  (table) => {
    return {
      idxRateLimitUserIdEndpointTimestamp: index(
        "idx_rate_limit_user_id_endpoint_timestamp",
      ).on(table.userId, table.endpoint, table.timestamp),
    }
  },
)

export const scriptContext = pgTable(
  "script_context",
  {
    id: uuid("id").primaryKey().defaultRandom(),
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
    id: uuid("id").primaryKey().defaultRandom(),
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

export const scriptContextRelations = relations(scriptContext, ({ one }) => ({
  script: one(scripts, {
    fields: [scriptContext.scriptId],
    references: [scripts.id],
  }),
}))

export const chats = pgTable(
  "chats",
  {
    id: uuid("id").primaryKey().defaultRandom(),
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
  },
  (table) => {
    return {
      idxChatScriptId: index("idx_chat_script_id").on(table.scriptId),
    }
  },
)

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  chatId: uuid("chat_id")
    .notNull()
    .references(() => chats.id, { onDelete: "cascade" }),
  role: pgEnum("message_role", ["user", "assistant"])("role").notNull(),
  content: text("content").notNull(),
  context: json("context"), // Optional context like script content, paragraph, etc
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const messageRelations = relations(messages, ({ one }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id],
  }),
}))

export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const planRelations = relations(plans, ({ many }) => ({
  periods: many(planPeriods),
}))

export const planPeriods = pgTable("plan_periods", {
  id: uuid("id").primaryKey().defaultRandom(),
  planId: uuid("plan_id")
    .references(() => plans.id)
    .notNull(),
  paddlePriceId: text("paddle_price_id").notNull(),
  period: text("period", { enum: ["monthly", "annual"] }).notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("USD"),
  credits: integer("credits"),
  shortsCredits: integer("shorts_credits"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const planPeriodRelations = relations(planPeriods, ({ one, many }) => ({
  plan: one(plans, {
    fields: [planPeriods.planId],
    references: [plans.id],
  }),
  subscriptions: many(subscriptions),
}))

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  planPeriodId: uuid("plan_period_id")
    .references(() => planPeriods.id)
    .notNull(),
  paddleSubscriptionId: text("paddle_subscription_id"),
  renewsAt: timestamp("renews_at"),
  // Paused and trialing are not relevant for epicscript, but we keep it for type safety parity with Paddle
  status: text("status", {
    enum: ["active", "canceled", "past_due", "paused", "trialing"],
  })
    .default("active")
    .notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false).notNull(),
  // When the last plan change happened
  lastPlanChangeAt: timestamp("last_plan_change_at"),
  // PlanPeriodId of the new plan that will take place in the next cycle
  nextPlanPeriodId: uuid("next_plan_period_id").references(
    () => planPeriods.id,
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const subscriptionRelations = relations(subscriptions, ({ one }) => ({
  planPeriod: one(planPeriods, {
    fields: [subscriptions.planPeriodId],
    references: [planPeriods.id],
  }),
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}))

export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .references(() => users.id)
      .notNull(),
    delta: integer("delta").notNull(), // + or – credits
    reason: text("reason", {
      enum: [
        "trial_start",
        "subscription_renewal",
        "subscription_creation",
        "subscription_update",
        "script_generation",
        "refund",
        "admin_adjustment",
        "resubscription",
      ],
    }).notNull(),
    relatedJobId: uuid("related_job_id").references(() => jobs.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      idxLedgerUserId: index("idx_ledger_user_id").on(table.userId),
    }
  },
)

export const creditLedgerRelations = relations(creditLedger, ({ one }) => ({
  user: one(users, { fields: [creditLedger.userId], references: [users.id] }),
  relatedJob: one(jobs, {
    fields: [creditLedger.relatedJobId],
    references: [jobs.id],
  }),
}))

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .references(() => users.id)
      .notNull(),
    promptTokens: integer("prompt_tokens"), // Tokens sent to the model
    completionTokens: integer("completion_tokens"), // Tokens received from the model
    creditsCharged: integer("credits_charged"), // filled after generation
    status: text("status", {
      enum: ["pending", "running", "succeeded", "failed"],
    })
      .default("pending")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      idxJobsUserIdCreatedAt: index("idx_jobs_user_id_created_at").on(
        table.userId,
        table.createdAt,
      ),
    }
  },
)

export const jobRelations = relations(jobs, ({ one }) => ({
  user: one(users, { fields: [jobs.userId], references: [users.id] }),
  creditLedger: one(creditLedger, {
    fields: [jobs.id],
    references: [creditLedger.relatedJobId],
  }),
}))

export const subscriptionHistory = pgTable("subscription_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  subscriptionId: uuid("subscription_id")
    .references(() => subscriptions.id)
    .notNull(),
  paddleSubscriptionId: text("paddle_subscription_id").notNull(),
  planPeriodId: uuid("plan_period_id").notNull(),
  startedAt: timestamp("started_at").notNull(),
  endedAt: timestamp("ended_at"),
  // Pra saber qual assinatura foi cancelada em "past_due" vs "active"
  statusAtCancel: text("status_at_cancel", {
    enum: ["active", "past_due"],
  }),
  wasResubscription: boolean("was_resubscription"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const subscriptionHistoryRelations = relations(
  subscriptionHistory,
  ({ one }) => ({
    user: one(users, {
      fields: [subscriptionHistory.userId],
      references: [users.id],
    }),
    subscription: one(subscriptions, {
      fields: [subscriptionHistory.subscriptionId],
      references: [subscriptions.id],
    }),
  }),
)

export const scriptPhaseOutputs = pgTable("script_phase_outputs", {
  id: uuid("id").primaryKey().defaultRandom(),
  scriptId: text("script_id")
    .references(() => scripts.id)
    .notNull(),
  phase: text("script_phase", {
    enum: [
      "research/facts",
      "research/examples",
      "research/patterns",
      "outline/macro",
      "outline/expansion",
      "outline/detailed",
      "hooks/generation",
      "hooks/selection",
      "draft",
      "refine/diagnostic",
      "refine/draft",
      "review",
    ],
  })
    .notNull()
    .default("research/facts"),
  payloadJson: json("payload_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const scriptPhaseOutputRelations = relations(
  scriptPhaseOutputs,
  ({ one }) => ({
    script: one(scripts, {
      fields: [scriptPhaseOutputs.scriptId],
      references: [scripts.id],
    }),
  }),
)
