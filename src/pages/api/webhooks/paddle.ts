import { env } from "@/env"
import { getPaddleInstance } from "@/server/api/services/paddle"
import { applySubscriptionPlanChange } from "@/server/api/use-cases/subscriptions/apply-subscription-plan-change"
import { cancelSubscription } from "@/server/api/use-cases/subscriptions/cancel-subscription"
import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import { resubscribe } from "@/server/api/use-cases/subscriptions/resubscribe"
import { subscriptionRenewal } from "@/server/api/use-cases/subscriptions/subscription-renewal"
import { updateSubscription } from "@/server/api/use-cases/subscriptions/update-subscription"
import { db } from "@/server/db"
import { subscriptions } from "@/server/db/schema"
import {
  EventEntity,
  EventName,
  SubscriptionCanceledEvent,
  SubscriptionPastDueEvent,
  SubscriptionUpdatedEvent,
  TransactionCompletedEvent,
} from "@paddle/paddle-node-sdk"
import { and, eq } from "drizzle-orm"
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
    case EventName.SubscriptionUpdated: {
      await subscriptionUpdatedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionCanceled: {
      await subscriptionCanceledEventProcessor(eventData)
      break
    }

    case EventName.TransactionCompleted: {
      await transactionCompletedEventProcessor(eventData)
      break
    }

    case EventName.SubscriptionPastDue: {
      await subscriptionPastDueEventProcessor(eventData)
      break
    }

    default:
      console.log(`Unhandled event type: ${eventData.eventType}`)
      break
  }
}

async function subscriptionPastDueEventProcessor(
  eventData: SubscriptionPastDueEvent,
) {
  const subscription = eventData.data

  if (!subscription.id) {
    throw new Error(
      "No paddleSubscriptionId found for subscription.past_due event",
    )
  }

  await updateSubscription({
    paddleSubscriptionId: subscription.id,
    status: "past_due",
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

async function subscriptionUpdatedEventProcessor(
  eventData: SubscriptionUpdatedEvent,
) {
  const subscription = eventData.data
  const isCanceled = subscription.scheduledChange?.action === "cancel"

  if (!subscription.id) {
    throw new Error(
      "No paddleSubscriptionId found for subscription.updated event",
    )
  }

  await updateSubscription({
    paddleSubscriptionId: subscription.id,
    cancelAtPeriodEnd: isCanceled,
    status: subscription.status,
  })
}

async function transactionCompletedEventProcessor(
  transactionCompletedEvent: TransactionCompletedEvent,
) {
  const subscription = transactionCompletedEvent.data
  const userId = (subscription.customData as { userId: string })?.userId

  if (!userId) {
    throw new Error("No userId found for transaction.completed event")
  }

  if (!subscription.subscriptionId) {
    throw new Error(
      "No paddleSubscriptionId found for transaction.completed event",
    )
  }

  const transactionType = await classifyTransactionCompleted(userId)

  const priceData = subscription.items[0]
  const paddlePriceId = priceData?.price?.id ?? ""
  const renewsAt = new Date(subscription.billingPeriod?.endsAt ?? "")
  const paddleSubscriptionId = subscription.subscriptionId

  switch (transactionType) {
    case "new_subscription": {
      await createSubscription({
        userId,
        paddleSubscriptionId,
        paddlePriceId,
        renewsAt,
        paddleCustomerId: subscription.customerId ?? "",
      })
      break
    }

    case "renewal": {
      await subscriptionRenewal({
        userId,
        paddlePriceId,
        renewsAt,
      })
      break
    }

    case "plan_change": {
      await applySubscriptionPlanChange({
        userId,
        paddleSubscriptionId,
        newPaddlePriceId: paddlePriceId,
        renewsAt: new Date(subscription.billingPeriod?.endsAt ?? ""),
      })
      break
    }

    case "resubscription": {
      await resubscribe({
        userId,
        newPaddleSubscriptionId: paddleSubscriptionId,
        renewsAt: new Date(subscription.billingPeriod?.endsAt ?? ""),
        paddlePriceId,
      })
      break
    }
  }
}

type TransactionType =
  | "new_subscription"
  | "renewal"
  | "plan_change"
  | "resubscription"

async function classifyTransactionCompleted(
  userId: string,
): Promise<TransactionType> {
  const subscription = await db.query.subscriptions.findFirst({
    where: and(eq(subscriptions.userId, userId)),
  })

  if (!subscription) {
    return "new_subscription"
  }

  if (subscription.status === "canceled") {
    return "resubscription"
  }

  // Se o nextPlanPeriodId existir, então uma alteração de plano foi agendada anteriormente
  if (Boolean(subscription.nextPlanPeriodId)) {
    return "plan_change"
  }

  return "renewal"
}
