import { db } from "@/server/db"
import { creditLedger, subscriptions } from "@/server/db/schema"

export async function createSubscription(
  subscription: typeof subscriptions.$inferInsert,
) {
  await db.insert(subscriptions).values(subscription)

  await db.insert(creditLedger).values({
    userId: subscription.userId,
    delta: 100, // TODO: get from plan
    reason: "subscription_creation",
  })
}
