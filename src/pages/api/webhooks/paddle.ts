import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import { updateSubscription } from "@/server/api/use-cases/subscriptions/update-subscription"
import {
  EventEntity,
  EventName,
  SubscriptionActivatedEvent,
} from "@paddle/paddle-node-sdk"
import type { NextApiRequest, NextApiResponse } from "next"
import type { Readable } from "node:stream"

// EXPORT config to tell Next.js to NOT parse the body
export const config = {
  api: { bodyParser: false },
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { eventData } = await verifyPaddleWebhook(req)

  if (eventData) {
    await webhookProcessor(eventData)
  }

  console.log("eventType", eventData.eventType)
  console.log("#################")
  console.log("data", eventData.data)
  console.log("#################")
  console.log("items", eventData.data.items[0])

  res.status(200).end("OK")
}

async function getRawBody(readable: Readable): Promise<Buffer> {
  const chunks = []
  for await (const chunk of readable) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

async function verifyPaddleWebhook(
  req: NextApiRequest,
): Promise<{ eventData: EventEntity }> {
  const signature = req.headers["paddle-signature"] as string
  const rawBody = await getRawBody(req)
  const rawRequestBody = rawBody.toString("utf-8")
  const privateKey = env.PADDLE_NOTIFICATION_WEBHOOK_SECRET

  try {
    if (!signature || !rawRequestBody) {
      throw new Error("Missing signature from header")
    }

    const paddle = getPaddleInstance()

    const eventData = await paddle.webhooks.unmarshal(
      rawRequestBody,
      privateKey,
      signature,
    )

    return { eventData }
  } catch (e) {
    console.error(e)
    throw new Error("Internal server error")
  }
}

async function webhookProcessor(eventData: EventEntity) {
  switch (eventData.eventType) {
    case EventName.SubscriptionActivated: {
      await subscriptionActivatedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionUpdated: {
      const subscription = eventData.data

      const isCanceled = subscription.scheduledChange?.action === "cancel"

      await updateSubscription({
        subscription: {
          paddleSubscriptionId: subscription.id,
          cancelAtPeriodEnd: isCanceled,
          status: subscription.status,
          renewsAt: new Date(subscription.nextBilledAt ?? ""),
        },
      })
      break
    }

    case EventName.SubscriptionCanceled: {
      const subscription = eventData.data

      break
    }

    case EventName.SubscriptionPaused: {
      const subscription = eventData.data

      break
    }

    case EventName.SubscriptionResumed: {
      const subscription = eventData.data

      break
    }

    default:
      console.log(`Unhandled event type: ${eventData.eventType}`)
      break
  }
}

async function subscriptionActivatedEventProcessor(
  eventData: SubscriptionActivatedEvent,
) {
  const subscription = eventData.data
  const priceData = subscription.items[0]

  const userId = (subscription.customData as { userId: string })?.userId
  const renewsAt = new Date(subscription.nextBilledAt ?? "")
  const status = subscription.status
  const cancelAtPeriodEnd = !!(
    subscription.scheduledChange?.action === "cancel"
  )
  const paddlePriceId = priceData?.price?.id ?? ""
  const paddleCustomerId = subscription.customerId ?? ""

  await createSubscription({
    subscription: {
      userId,
      renewsAt,
      status,
      cancelAtPeriodEnd,
      paddleSubscriptionId: subscription.id,
      paddlePriceId,
      paddleCustomerId,
    },
  })
}
