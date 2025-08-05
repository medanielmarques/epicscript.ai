import { db } from "@/server/db"
import { subscriptionHistory, subscriptions } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

// Esse use case só deve ser chamado no fim do ciclo de vida da subscription, quando a assinatura é cancelada de fato.
export async function cancelSubscription({
  paddleSubscriptionId,
  userId,
}: {
  paddleSubscriptionId: string
  userId: string
}) {
  await db.transaction(async (tx) => {
    const subscription = await tx.query.subscriptions.findFirst({
      where: eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId),
    })

    if (!subscription) {
      throw new Error("Subscription not found")
    }

    await tx
      .update(subscriptions)
      .set({
        status: "canceled",
        lastPlanChangeAt: null,
        nextPlanPeriodId: null,
        cancelAtPeriodEnd: false,
        renewsAt: null,
        paddleSubscriptionId: null,
      })
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId),
        ),
      )

    await tx
      .update(subscriptionHistory)
      .set({
        endedAt: new Date(),
        statusAtCancel: subscription.status as "active" | "past_due",
      })
      .where(eq(subscriptionHistory.paddleSubscriptionId, paddleSubscriptionId))
  })
}
