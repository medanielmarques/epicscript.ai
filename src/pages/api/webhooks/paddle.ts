import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import { EventEntity, EventName } from "@paddle/paddle-node-sdk"
import type { NextApiRequest, NextApiResponse } from "next"
import type { Readable } from "node:stream"

// EXPORT config to tell Next.js NOT to parse the body
export const config = {
  api: {
    bodyParser: false,
  },
}

// Get raw body as string
async function getRawBody(readable: Readable): Promise<Buffer> {
  const chunks = []
  for await (const chunk of readable) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

async function verifyPaddleWebhook(req: NextApiRequest, res: NextApiResponse) {
  const signature = req.headers["paddle-signature"] as string
  const rawBody = await getRawBody(req)
  const rawRequestBody = rawBody.toString("utf-8")
  const privateKey = env.PADDLE_NOTIFICATION_WEBHOOK_SECRET

  console.log("#################")
  console.log("signature -> ", signature)
  console.log("rawRequestBody -> ", rawRequestBody)
  console.log("privateKey -> ", privateKey)
  console.log("#################")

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
      await webhookProcessor(eventData)
    }

    return res.status(200).json({ status: 200, eventName })
  } catch (e) {
    console.log(e)
    return res.status(500).json({ error: "Internal server error" })
  }
}

async function webhookProcessor(eventData: EventEntity) {
  switch (eventData.eventType) {
    case EventName.SubscriptionCreated: {
      const subscription = eventData.data
      const priceData = subscription.items[0]

      console.log(subscription)
      console.log("#################")
      console.log(priceData)

      const userId = (subscription.customData as { userId: string })?.userId
      const renewsAt = new Date(subscription.nextBilledAt ?? "")
      const status = subscription.status
      const cancelAtPeriodEnd = false // Que informação devo usar pra popular isso?
      const paddlePriceId = priceData?.price?.id ?? ""

      await createSubscription({
        subscription: {
          userId,
          renewsAt,
          status,
          cancelAtPeriodEnd,
          paddleSubscriptionId: subscription.id,
          paddlePriceId,
        },
      })
    }
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await verifyPaddleWebhook(req, res)

  res.status(200).end("OK")
}
