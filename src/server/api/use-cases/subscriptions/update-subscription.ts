import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type UpdateSubscriptionInput = {
  paddleSubscriptionId: string
  status: SubscriptionStatus
  cancelAtPeriodEnd?: boolean
}

export async function updateSubscription({
  paddleSubscriptionId,
  status,
  cancelAtPeriodEnd = false,
}: UpdateSubscriptionInput) {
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
        status,
        cancelAtPeriodEnd,
      })
      .where(eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId))
  })
}
