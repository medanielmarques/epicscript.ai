import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function createSubscription({
  subscription,
  paddleId,
}: {
  subscription: typeof subscriptions.$inferInsert
  paddleId: string
}) {
  await db.insert(subscriptions).values(subscription)

  const planPeriod = await db.query.planPeriods.findFirst({
    where: eq(planPeriods.paddleId, paddleId),
  })

  if (!planPeriod) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Plan period not found",
    })
  }

  await db.insert(creditLedger).values({
    userId: subscription.userId,
    delta: planPeriod.credits,
    reason: "subscription_creation",
  })
}
