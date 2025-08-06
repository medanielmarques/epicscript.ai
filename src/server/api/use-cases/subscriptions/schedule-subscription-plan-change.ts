import { getPaddleInstance } from "@/server/api/services/paddle"
import { db } from "@/server/db"
import { planPeriods, subscriptions } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function scheduleSubscriptionPlanChange({
  subscriptionId,
  newPlanPeriodId,
}: {
  subscriptionId: string
  newPlanPeriodId: string
}) {
  try {
    await db.transaction(async (tx) => {
      const subscription = await tx.query.subscriptions.findFirst({
        where: eq(subscriptions.id, subscriptionId),
      })

      if (!subscription) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Subscription not found",
        })
      }

      const currentPlan = await tx.query.planPeriods.findFirst({
        where: eq(planPeriods.id, subscription.planPeriodId),
      })

      if (!currentPlan) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Current plan not found",
        })
      }

      if (currentPlan.id === newPlanPeriodId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Subscription already has the same plan",
        })
      }

      // If the subscription was already changed in this cycle, we can't schedule it again
      // When the actual plan change is applied, the lastPlanChangeAt is set to null
      if (Boolean(subscription.lastPlanChangeAt)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Subscription already has a plan change scheduled in this cycle",
        })
      }

      const newPlanPeriod = await tx.query.planPeriods.findFirst({
        where: eq(planPeriods.id, newPlanPeriodId),
      })

      if (!newPlanPeriod) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "New plan period not found",
        })
      }

      const paddle = getPaddleInstance()

      console.log("Updating subscription", subscription.paddleSubscriptionId)
      console.log("New plan period", newPlanPeriod.paddlePriceId)

      await paddle.subscriptions.update(
        subscription.paddleSubscriptionId ?? "",
        {
          items: [
            {
              priceId: newPlanPeriod.paddlePriceId,
              quantity: 1,
            },
          ],
          prorationBillingMode: "do_not_bill",
        },
      )

      await tx
        .update(subscriptions)
        .set({
          lastPlanChangeAt: new Date(),
          nextPlanPeriodId: newPlanPeriodId,
        })
        .where(eq(subscriptions.id, subscriptionId))
    })
  } catch (error) {
    console.error(error)
    throw error
  }
}
