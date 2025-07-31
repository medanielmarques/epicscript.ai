import { db } from "@/server/db"
import {
  creditLedger,
  planPeriods,
  subscriptions,
  users,
} from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type CreateSubscriptionInput = {
  paddleSubscriptionId: string
  paddleCustomerId: string
  userId: string
  renewsAt: Date
  status: SubscriptionStatus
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
    throw new Error("Plan period not found")
  }

  await db.insert(subscriptions).values({
    ...subscription,
    planPeriodId: planPeriod.id,
  })

  const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ paddleCustomerId: subscription.paddleCustomerId })
      .where(eq(users.id, subscription.userId))

    await tx.insert(creditLedger).values({
      userId: subscription.userId,
      delta: credits,
      reason: "subscription_creation",
    })
  })
}
