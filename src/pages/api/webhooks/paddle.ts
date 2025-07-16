import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import {
  EventEntity,
  EventName,
  SubscriptionCreatedEvent,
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
    case EventName.SubscriptionCreated: {
      await subscriptionCreatedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionUpdated: {
      // Este evento vai capturar quando uma subscription é agendada para cancelar
      const subscription = eventData.data

      console.log("Subscription updated:", subscription)

      const cancelAtPeriodEnd = !!(
        subscription.scheduledChange?.action === "cancel"
      )

      // TODO: Implementar updateSubscription use case
      console.log("Cancel at period end:", cancelAtPeriodEnd)
      break
    }

    case EventName.SubscriptionCanceled: {
      // Este evento vai capturar quando uma subscription é efetivamente cancelada
      const subscription = eventData.data

      console.log("Subscription canceled:", subscription)

      // TODO: Implementar updateSubscription use case para status = "canceled"
      break
    }

    case EventName.SubscriptionPaused: {
      // Este evento vai capturar quando uma subscription é pausada
      const subscription = eventData.data

      console.log("Subscription paused:", subscription)

      // TODO: Implementar updateSubscription use case para status = "paused"
      break
    }

    case EventName.SubscriptionResumed: {
      // Este evento vai capturar quando uma subscription é retomada
      const subscription = eventData.data

      console.log("Subscription resumed:", subscription)

      // TODO: Implementar updateSubscription use case para status = "active"
      break
    }

    default:
      console.log(`Unhandled event type: ${eventData.eventType}`)
      break
  }
}

async function subscriptionCreatedEventProcessor(
  eventData: SubscriptionCreatedEvent,
) {
  const subscription = eventData.data
  const priceData = subscription.items[0]

  console.log(subscription)
  console.log("#################")
  console.log(priceData)

  const userId = (subscription.customData as { userId: string })?.userId
  const renewsAt = new Date(subscription.nextBilledAt ?? "")
  const status = subscription.status
  const cancelAtPeriodEnd = !!(
    subscription.scheduledChange?.action === "cancel"
  )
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
