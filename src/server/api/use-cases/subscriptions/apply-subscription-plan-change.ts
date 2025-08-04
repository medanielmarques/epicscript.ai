import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { eq } from "drizzle-orm"

type ApplySubscriptionPlanChangeInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  newPaddlePriceId: string
  userId: string
}
// This use case should ONLY be used to update the subscription on the DAY it ACTUALLY changes
// Used for upgrades/downgrades OR monthly -> annual OR annual -> monthly
export async function applySubscriptionPlanChange(
  subscription: ApplySubscriptionPlanChangeInput,
) {
  await db.transaction(async (tx) => {
    const planPeriod = await tx.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, subscription.newPaddlePriceId),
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
        planPeriodId: planPeriod.id,
        renewsAt: subscription.renewsAt,
        lastPlanChangeAt: null,
        nextPlanPeriodId: null,
      })
      .where(
        eq(
          subscriptions.paddleSubscriptionId,
          subscription.paddleSubscriptionId,
        ),
      )
  })
}
