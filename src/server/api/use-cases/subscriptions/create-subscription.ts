import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type CreateSubscriptionInput = {
  paddleSubscriptionId: string
  paddleCustomerId: string
  userId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
  paddlePriceId: string
}

export async function createSubscription({
  subscription,
}: {
  subscription: CreateSubscriptionInput
}) {
  const planPeriod = await db.query.planPeriods.findFirst({
    where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
  })

  if (!planPeriod) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Plan period not found",
    })
  }

  await db.insert(subscriptions).values({
    ...subscription,
    planPeriodId: planPeriod.id,
    paddleCustomerId: subscription.paddleCustomerId,
  })

  await db.insert(creditLedger).values({
    userId: subscription.userId,
    delta: planPeriod.credits,
    reason: "subscription_creation",
  })
}
