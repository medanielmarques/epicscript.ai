import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function subscriptionRenewal({
  paddlePriceId,
  userId,
  renewsAt,
}: {
  paddlePriceId: string
  userId: string
  renewsAt: Date
}) {
  await db.transaction(async (tx) => {
    const subscription = await tx.query.subscriptions.findFirst({
      where: eq(subscriptions.userId, userId),
    })

    if (!subscription) {
      throw new Error("Subscription not found")
    }

    const planPeriod = await tx.query.planPeriods.findFirst({
      where: eq(planPeriods.paddlePriceId, paddlePriceId),
    })

    if (!planPeriod) {
      throw new Error("Plan period not found")
    }

    await tx
      .update(subscriptions)
      .set({ renewsAt })
      .where(eq(subscriptions.id, subscription.id))

    const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

    await tx.insert(creditLedger).values({
      userId,
      delta: credits,
      reason: "subscription_renewal",
    })
  })
}
