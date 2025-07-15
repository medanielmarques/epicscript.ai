import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import type { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const isValid = verifyPaddleWebhook(req.body) // use assinatura PGP
  // if (!isValid) return res.status(400).end("Invalid signature")

  const subscription = req.body.data
  const priceData = req.body.data.items[0]

  console.log(subscription)
  console.log("#################")
  console.log(priceData)

  const userId = subscription.custom_data.userId
  const renewsAt = new Date(subscription.next_billed_at)
  const status = subscription.status as
    | "trial"
    | "active"
    | "past_due"
    | "canceled" // get the actual Paddle status Enum
  const cancelAtPeriodEnd = false // Que informação devo usar pra popular isso?

  switch (req.body.event_type) {
    case "subscription.created":
      await createSubscription({
        subscription: {
          userId,
          renewsAt,
          status,
          cancelAtPeriodEnd,
          paddleSubscriptionId: subscription.id,
          paddlePriceId: priceData.price.id,
        },
      })

      break

    case "subscription_payment_succeeded":
      // Renove créditos
      // Atualize status da subscription
      break

    case "subscription_cancelled":
      // Atualize status e possivelmente cancele no final do ciclo
      break

    case "subscription_updated":
      // Atualize plano, valores, etc
      break

    default:
      break
  }

  res.status(200).end("OK")
}
