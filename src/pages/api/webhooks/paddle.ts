import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { cancelSubscription } from "@/server/api/use-cases/subscriptions/cancel-subscription"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import { subscriptionRenewal } from "@/server/api/use-cases/subscriptions/subscription-renewal"
import { updateSubscription } from "@/server/api/use-cases/subscriptions/update-subscription"
import { updateSubscriptionWithPlanChange } from "@/server/api/use-cases/subscriptions/update-subscription-with-plan-change"
import {
  EventEntity,
  EventName,
  SubscriptionActivatedEvent,
  SubscriptionCanceledEvent,
  SubscriptionPausedEvent,
  SubscriptionResumedEvent,
  SubscriptionUpdatedEvent,
  TransactionBilledEvent,
  TransactionCompletedEvent,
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

  console.log("##################################")
  console.log("##################################")
  console.log("eventType -> ", eventData.eventType)
  console.log("##################################")
  console.log("##################################")
  console.log("data -> ", eventData.data)
  console.log("##################################")
  console.log("##################################")
  console.log("items -> ", eventData.data.items[0])
  console.log("##################################")
  console.log("##################################")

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
      await subscriptionUpdatedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionCanceled: {
      await subscriptionCanceledEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionPaused: {
      await subscriptionPausedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionResumed: {
      await subscriptionResumedEventProcessor(eventData)
      break
    }

    // Acho que isso não é necessário
    case EventName.TransactionBilled: {
      await transactionBilledEventProcessor(eventData)
      break
    }

    case EventName.TransactionCompleted: {
      await transactionCompletedEventProcessor(eventData)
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

async function subscriptionCanceledEventProcessor(
  eventData: SubscriptionCanceledEvent,
) {
  const subscription = eventData.data
  const userId = (subscription.customData as { userId: string })?.userId

  if (!userId) {
    throw new Error(
      "No userId found in subscription customData for canceled event",
    )
  }

  await cancelSubscription({
    paddleSubscriptionId: subscription.id,
    userId,
  })
}

async function subscriptionPausedEventProcessor(
  eventData: SubscriptionPausedEvent,
) {
  const subscription = eventData.data
  const userId = (subscription.customData as { userId: string })?.userId

  await updateSubscription({
    userId,
    paddleSubscriptionId: subscription.id,
    cancelAtPeriodEnd: false,
    status: subscription.status,
    renewsAt: new Date(subscription.nextBilledAt ?? ""),
  })
}

async function subscriptionResumedEventProcessor(
  eventData: SubscriptionResumedEvent,
) {
  const subscription = eventData.data
  const userId = (subscription.customData as { userId: string })?.userId

  await updateSubscription({
    userId,
    paddleSubscriptionId: subscription.id,
    cancelAtPeriodEnd: false,
    status: subscription.status,
    renewsAt: new Date(subscription.nextBilledAt ?? ""),
  })
}

async function transactionBilledEventProcessor(
  eventData: TransactionBilledEvent,
) {
  // Handle subscription renewals when transaction is billed
  const transaction = eventData.data

  if (transaction.subscriptionId) {
    // This is a subscription renewal
    const customData = transaction.customData as { userId: string } | null
    const userId = customData?.userId

    if (!userId) {
      throw new Error(
        "No userId found in transaction customData for billing event",
      )
    }

    // Get price ID from transaction items
    const priceData = transaction.items[0]
    const paddlePriceId = priceData?.price?.id

    if (!paddlePriceId) {
      throw new Error(
        "No price ID found in transaction items for billing event",
      )
    }

    await subscriptionRenewal({
      paddlePriceId,
      userId,
    })
  }
}

async function subscriptionUpdatedEventProcessor(
  eventData: SubscriptionUpdatedEvent,
) {
  const subscription = eventData.data
  const isCanceled = subscription.scheduledChange?.action === "cancel"

  // Check if this is a plan change (upgrade/downgrade)
  const priceData = subscription.items[0]
  const currentPaddlePriceId = priceData?.price?.id
  const userId = (subscription.customData as { userId: string })?.userId

  if (currentPaddlePriceId) {
    // Update the subscription with new plan period
    await updateSubscription({
      userId,
      paddleSubscriptionId: subscription.id,
      paddlePriceId: currentPaddlePriceId,
      cancelAtPeriodEnd: isCanceled,
      status: subscription.status,
      renewsAt: new Date(subscription.nextBilledAt ?? ""),
    })
  } else {
    // Regular update without plan change
    await updateSubscription({
      userId,
      paddleSubscriptionId: subscription.id,
      cancelAtPeriodEnd: isCanceled,
      status: subscription.status,
      renewsAt: new Date(subscription.nextBilledAt ?? ""),
    })
  }
}

async function transactionCompletedEventProcessor(
  eventData: TransactionCompletedEvent,
) {
  // Handle one-time purchases or completed subscription transactions
  const subscription = eventData.data
  const priceData = subscription.items[0]

  const userId = (subscription.customData as { userId: string })?.userId

  const currentPaddlePriceId = priceData?.price?.id
  const paddlePriceId = priceData?.price?.id ?? ""
  const renewsAt = new Date(subscription.nextBilledAt ?? "")

  if (!userId) {
    throw new Error("No userId found for transaction.completed event")
  }

  await updateSubscriptionWithPlanChange({
    userId,
    paddleSubscriptionId: subscription.id,
    paddlePriceId,
    renewsAt,
  })

  // For now, just log the event
  // You can implement additional logic here if needed for one-time purchases
}
