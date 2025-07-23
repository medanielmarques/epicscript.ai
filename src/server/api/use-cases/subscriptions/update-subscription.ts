import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type UpdateSubscriptionInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
  paddlePriceId?: string
  userId: string
}

export async function updateSubscription(
  subscription: UpdateSubscriptionInput,
) {
  await db.transaction(async (tx) => {
    let planPeriod: typeof planPeriods.$inferSelect | undefined

    if (subscription.paddlePriceId) {
      const planPeriodResult = await tx.query.planPeriods.findFirst({
        where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
      })

      if (planPeriodResult) {
        planPeriod = planPeriodResult

        await tx.insert(creditLedger).values({
          userId: subscription.userId,
          delta: planPeriod.price,
          reason: "subscription_update",
        })
      }
    }

    await tx
      .update(subscriptions)
      .set({
        ...(planPeriod && { planPeriodId: planPeriod.id }),
        renewsAt: subscription.renewsAt,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      })
      .where(
        eq(
          subscriptions.paddleSubscriptionId,
          subscription.paddleSubscriptionId,
        ),
      )
  })
}
