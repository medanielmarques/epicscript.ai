import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

export async function cancelSubscription({
  paddleSubscriptionId,
  userId,
}: {
  paddleSubscriptionId: string
  userId: string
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
}
