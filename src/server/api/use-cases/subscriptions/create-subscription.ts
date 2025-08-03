import { db } from "@/server/db"
import {
  creditLedger,
  planPeriods,
  subscriptions,
  users,
} from "@/server/db/schema"
import { eq } from "drizzle-orm"

type CreateSubscriptionInput = {
  paddleSubscriptionId: string
  paddleCustomerId: string
  userId: string
  renewsAt: Date
  paddlePriceId: string
}

export async function createSubscription({
  subscription,
}: {
  subscription: CreateSubscriptionInput
}) {
  await db.transaction(async (tx) => {
    const planPeriod = await tx.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
    })

    if (!planPeriod) {
      throw new Error("Plan period not found")
    }

    await tx.insert(subscriptions).values({
      ...subscription,
      status: "active",
      planPeriodId: planPeriod.id,
    })

    const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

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
