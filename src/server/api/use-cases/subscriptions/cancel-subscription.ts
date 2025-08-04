import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

// Esse use case só deve ser chamado no fim do ciclo de vida da subscription, quando a assinatura é cancelada de fato.
export async function cancelSubscription({
  paddleSubscriptionId,
  userId,
}: {
  paddleSubscriptionId: string
  userId: string
}) {
  await db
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
}
