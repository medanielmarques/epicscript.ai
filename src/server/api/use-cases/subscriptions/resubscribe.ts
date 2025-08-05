import { db } from "@/server/db"
import {
  creditLedger,
  planPeriods,
  subscriptionHistory,
  subscriptions,
} from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function resubscribe({
  userId,
  newPaddleSubscriptionId,
  renewsAt,
  paddlePriceId,
}: {
  userId: string
  newPaddleSubscriptionId: string
  renewsAt: Date
  paddlePriceId: string
}) {
  await db.transaction(async (tx) => {
    const subscription = await tx.query.subscriptions.findFirst({
      where: eq(subscriptions.userId, userId),
    })

    if (!subscription) {
      throw new Error("Subscription not found")
    }

    const planPeriod = await db.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, paddlePriceId),
    })

    if (!planPeriod) {
      throw new Error("Plan period not found")
    }

    const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

    await tx
      .update(subscriptions)
      .set({
        paddleSubscriptionId: newPaddleSubscriptionId,
        status: "active",
        renewsAt,
        planPeriodId: planPeriod.id,
      })
      .where(eq(subscriptions.userId, userId))

    await tx.insert(creditLedger).values({
      userId: subscription.userId,
      delta: credits,
      reason: "resubscription",
    })

    await tx.insert(subscriptionHistory).values({
      userId,
      subscriptionId: subscription?.id ?? "",
      paddleSubscriptionId: newPaddleSubscriptionId,
      planPeriodId: planPeriod.id,
      startedAt: new Date(),
      wasResubscription: true,
    })
  })
}
