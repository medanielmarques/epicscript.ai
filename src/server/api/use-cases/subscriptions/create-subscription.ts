import { db } from "@/server/db"
import {
  creditLedger,
  planPeriods,
  subscriptionHistory,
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
  paddleCustomerId,
  paddlePriceId,
  userId,
  renewsAt,
  paddleSubscriptionId,
}: CreateSubscriptionInput) {
  await db.transaction(async (tx) => {
    const existingSubscription = await tx.query.subscriptions.findFirst({
      where: eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId),
    })

    if (existingSubscription) {
      throw new Error("Subscription already exists")
    }

    const planPeriod = await tx.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, paddlePriceId),
    })

    if (!planPeriod) {
      throw new Error("Plan period not found")
    }

    const [subscription] = await tx
      .insert(subscriptions)
      .values({
        paddleSubscriptionId,
        userId,
        renewsAt,
        status: "active",
        planPeriodId: planPeriod.id,
      })
      .returning({ id: subscriptions.id })

    const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

    await tx
      .update(users)
      .set({ paddleCustomerId: paddleCustomerId })
      .where(eq(users.id, userId))

    await tx.insert(creditLedger).values({
      userId,
      delta: credits,
      reason: "subscription_creation",
    })

    await tx.insert(subscriptionHistory).values({
      userId,
      subscriptionId: subscription?.id ?? "",
      paddleSubscriptionId,
      planPeriodId: planPeriod.id,
      startedAt: new Date(),
    })
  })
}
