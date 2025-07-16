import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

export async function cancelSubscription({
  userId,
  paddleSubscriptionId,
}: {
  userId: string
  paddleSubscriptionId: string
}) {
  await db
    .update(subscriptions)
    .set({ status: "canceled" })
    .where(
      and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId),
      ),
    )

  return { success: true }
}
