import { getPaddleInstance } from "@/server/api/services/paddle"
import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function manageSubscription({ userId }: { userId: string }) {
  const paddle = getPaddleInstance()

  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  })

  if (!subscription) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Subscription not found",
    })
  }

  const session = await paddle.customerPortalSessions.create(
    subscription.paddleCustomerId,
    [subscription.paddleSubscriptionId],
  )

  const manageSubscriptionUrl = session.urls.general.overview

  return {
    manageSubscriptionUrl,
  }
}
