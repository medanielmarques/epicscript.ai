import { db } from "@/server/db"
import { planPeriods, subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type UpdateSubscriptionInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
  paddlePriceId?: string
}

export async function updateSubscription(
  subscription: UpdateSubscriptionInput,
) {
  let planPeriodId: string | undefined

  if (subscription.paddlePriceId) {
    const planPeriod = await db.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
    })

    if (planPeriod) {
      planPeriodId = planPeriod.id
    }
  }

  await db
    .update(subscriptions)
    .set({
      ...(planPeriodId && { planPeriodId }),
      renewsAt: subscription.renewsAt,
      status: subscription.status,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    })
    .where(
      eq(subscriptions.paddleSubscriptionId, subscription.paddleSubscriptionId),
    )
}
