import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import type { NextApiRequest, NextApiResponse } from "next"

async function verifyPaddleWebhook(req: NextApiRequest, res: NextApiResponse) {
  const signature = req.headers["paddle-signature"] as string
  const rawRequestBody = req.body
  const privateKey = env.PADDLE_NOTIFICATION_WEBHOOK_SECRET

  try {
    if (!signature || !rawRequestBody) {
      return res.status(400).json({ error: "Missing signature from header" })
    }

    const paddle = getPaddleInstance()

    const eventData = await paddle.webhooks.unmarshal(
      rawRequestBody,
      privateKey,
      signature,
    )
    const eventName = eventData?.eventType ?? "Unknown event"

    if (eventData) {
      await webhookProcessor.processEvent(eventData)
    }

    return res.status(200).json({ status: 200, eventName })
  } catch (e) {
    console.log(e)
    return res.status(500).json({ error: "Internal server error" })
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await verifyPaddleWebhook(req, res)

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

    case "subscription.updated":
      // Renove créditos
      // Atualize status da subscription
      break

    case "subscription.cancelled":
      // Atualize status e possivelmente cancele no final do ciclo
      break

    case "subscription.updated":
      // Atualize plano, valores, etc
      break

    default:
      break
  }

  res.status(200).end("OK")
}
