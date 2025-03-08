import { env } from "@/env"
import { db } from "@/server/db"
import { rateLimits } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { and, eq, gt, sql } from "drizzle-orm"

type RateLimitedEndpoint = keyof typeof RATE_LIMITS

const RATE_LIMITS = {
  "script.create": { limit: 10, windowInSeconds: 60 },
  "script.getAll": { limit: 20, windowInSeconds: 60 },
  "script.get": { limit: 10, windowInSeconds: 60 },
  "script.update": { limit: 30, windowInSeconds: 60 },
  "script.delete": { limit: 30, windowInSeconds: 60 },
  "script.changeParentFolder": { limit: 30, windowInSeconds: 60 },

  "scriptContext.generateScriptFromAnswers": { limit: 5, windowInSeconds: 60 },
  "scriptContext.get": { limit: 30, windowInSeconds: 60 },
  "scriptContext.update": { limit: 30, windowInSeconds: 60 },
  "scriptContext.getAnswers": { limit: 15, windowInSeconds: 60 },
  "scriptContext.updateQuestionAnswer": { limit: 30, windowInSeconds: 60 },
  "scriptContext.suggestScriptCategory": { limit: 10, windowInSeconds: 60 },

  "folder.create": { limit: 30, windowInSeconds: 60 },
  "folder.getFolderContent": { limit: 30, windowInSeconds: 60 },
  "folder.update": { limit: 30, windowInSeconds: 60 },
  "folder.delete": { limit: 30, windowInSeconds: 60 },
  "folder.changeParentFolder": { limit: 30, windowInSeconds: 60 },

  "ai.ask": { limit: 10, windowInSeconds: 60 },
  "ai.enhance": { limit: 10, windowInSeconds: 60 },

  "suggestion.generate": { limit: 15, windowInSeconds: 60 },

  "chat.create": {
    limit: 10,
    windowInSeconds: 60,
  },
  "chat.get": {
    limit: 100,
    windowInSeconds: 60,
  },
  "chat.list": {
    limit: 100,
    windowInSeconds: 60,
  },
  "chat.delete": {
    limit: 10,
    windowInSeconds: 60,
  },
  "chat.update": {
    limit: 30,
    windowInSeconds: 60,
  },
  "chat.sendMessage": {
    limit: 30,
    windowInSeconds: 60,
  },

  "production-notes.create": { limit: 30, windowInSeconds: 60 },
  "production-notes.get": { limit: 30, windowInSeconds: 60 },
  "production-notes.update": { limit: 30, windowInSeconds: 60 },
  "production-notes.delete": { limit: 30, windowInSeconds: 60 },
} as const

export async function checkRateLimit(
  userId: string,
  endpoint: RateLimitedEndpoint,
) {
  if (Boolean(env.IS_E2E_TEST) || Boolean(env.NODE_ENV === "development"))
    return

  const config = RATE_LIMITS[endpoint]
  if (!config) return

  const windowStart = new Date(Date.now() - config.windowInSeconds * 1000)

  // Count requests in the current window
  const count = await db
    .select({ count: sql<number>`count(*)` })
    .from(rateLimits)
    .where(
      and(
        eq(rateLimits.userId, userId),
        eq(rateLimits.endpoint, endpoint),
        gt(rateLimits.timestamp, windowStart),
      ),
    )
    .then((result) => result[0]?.count ?? 0)

  if (count >= config.limit) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: `Rate limit exceeded for ${endpoint}. Please try again later.`,
    })
  }

  // Record this request
  await db.insert(rateLimits).values({
    userId,
    endpoint,
  })
}
