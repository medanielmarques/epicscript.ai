import { getPaddleInstance } from "@/server/api/services/paddle"
import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

export async function cancelSubscription({
  userId,
  // paddleSubscriptionId,
}: {
  userId: string
  // paddleSubscriptionId: string
}) {
  // await db
  //   .update(subscriptions)
  //   .set({ status: "canceled" })
  //   .where(
  //     and(
  //       eq(subscriptions.userId, userId),
  //       eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId),
  //     ),
  //   )

  const paddle = getPaddleInstance()

  try {
    const session = await paddle.customerPortalSessions.create(userId, [
      "sub_01k09yxtp2ar1m2cqkw9zw6nan",
    ])

    return session
  } catch (error) {
    console.error(error)
    throw new Error("Failed to cancel subscription")
  }
}
