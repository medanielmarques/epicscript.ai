import { db } from "@/server/db"
import { creditLedger, planPeriods, subscriptions } from "@/server/db/schema"
import { SubscriptionStatus } from "@paddle/paddle-node-sdk"
import { eq } from "drizzle-orm"

type UpdateSubscriptionInput = {
  paddleSubscriptionId: string
  renewsAt: Date
  status: SubscriptionStatus
  cancelAtPeriodEnd: boolean
  paddlePriceId?: string
  userId: string
}

export async function updateSubscription(
  subscription: UpdateSubscriptionInput,
) {
  await db.transaction(async (tx) => {
    let planPeriod: typeof planPeriods.$inferSelect | undefined

    // Atualmente é uma lógica de renewal, mas está correto fazer isso aqui?
    // Lógica tambem nao ta 100% correta, atualmente to verificando se o priceId vem no webhook, e caso sim, adiciono creditos na conta. O que nao faz sentido, pois essa informacao vem em varios contextos diferentes, o que faz creditos serem adicionados em cenários que não deveriam.
    if (subscription.paddlePriceId) {
      const planPeriodResult = await tx.query.planPeriods.findFirst({
        where: eq(planPeriods.paddlePriceId, subscription.paddlePriceId),
      })

      if (planPeriodResult) {
        planPeriod = planPeriodResult

        const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

        await tx.insert(creditLedger).values({
          userId: subscription.userId,
          delta: credits,
          reason: "subscription_update",
        })
      }
    }

    await tx
      .update(subscriptions)
      .set({
        ...(planPeriod && { planPeriodId: planPeriod.id }),
        renewsAt: subscription.renewsAt,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      })
      .where(
        eq(
          subscriptions.paddleSubscriptionId,
          subscription.paddleSubscriptionId,
        ),
      )
  })
}
