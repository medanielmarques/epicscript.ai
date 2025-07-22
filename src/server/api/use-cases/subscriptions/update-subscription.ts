import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"

type UpdateSubscriptionInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
}

export async function updateSubscription({
  subscription,
}: {
  subscription: UpdateSubscriptionInput
}) {
  await db.update(subscriptions).set({
    ...subscription,
  })
}
