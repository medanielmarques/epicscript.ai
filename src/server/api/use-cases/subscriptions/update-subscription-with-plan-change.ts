import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type UpdateSubscriptionWithPlanChangeInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
  paddlePriceId: string
  userId: string
}
// This use case should ONLY be used to update the subscription on the DAY it ACTUALLY changes
// Used for upgrades/downgrades/monthly -> annual/annual -> monthly
export async function updateSubscriptionWithPlanChange(
  subscription: UpdateSubscriptionWithPlanChangeInput,
) {
  await db.transaction(async (tx) => {
    const planPeriod = await tx.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
    })

    if (!planPeriod) {
      throw new Error("Plan period not found")
    }

    const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

    await tx.insert(creditLedger).values({
      userId: subscription.userId,
      delta: credits,
      reason: "subscription_update",
    })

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
