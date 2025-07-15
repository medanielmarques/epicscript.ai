import { createSubscription } from "@/server/api/use-cases/subscriptions/create-subscription"
import { db } from "@/server/db"
import { creditLedger, subscriptions } from "@/server/db/schema"
import { type Subscription as PaddleSubscription } from "@paddle/paddle-node-sdk"
// ???
import type { NextApiRequest, NextApiResponse } from "next"

type Subscription = {
  price: {
    id: string
    name: string
    type: string
    status: string
    quantity: { maximum: number; minimum: number }
    tax_mode: string
    seller_id: string
    created_at: string
    product_id: string
    unit_price: { amount: string; currency_code: string }
    updated_at: string
    custom_data: string | null
    description: string
    import_meta: string | null
    trial_period: string | null
    billing_cycle: { interval: string; frequency: number }
    unit_price_overrides: string[]
  }
  status: string
  product: {
    id: string
    name: string
    type: string
    status: string
    image_url: string | null
    seller_id: string
    created_at: string
    updated_at: string
    custom_data: string | null
    description: string | null
    tax_category: string
  }
  quantity: 1
  recurring: true
  created_at: "2025-07-13T13:35:45.846Z"
  updated_at: "2025-07-13T13:35:45.846Z"
  trial_dates: null
  next_billed_at: "2025-08-13T13:35:45.036718Z"
  previously_billed_at: "2025-07-13T13:35:45.036718Z"
}

type PaddleWebhook = {
  data: {
    id: string
    items: Subscription[]
    status: string
    discount: null
    paused_at: string | null
    address_id: string
    created_at: string
    started_at: string
    updated_at: string
    business_id: string | null
    canceled_at: string | null
    custom_data: {
      userId: string
    }
    customer_id: string
    import_meta: string | null
    billing_cycle: { interval: string; frequency: number }
    currency_code: string
    next_billed_at: string
    transaction_id: string
    billing_details: string | null
    collection_mode: string
    first_billed_at: string
    scheduled_change: string | null
    current_billing_period: {
      ends_at: string
      starts_at: string
    }
  }
  event_id: "evt_01k01zzctwxrps3ghqs88ahvcf"
  event_type: "subscription.created"
  occurred_at: "2025-07-13T13:35:46.012313Z"
  notification_id: "ntf_01k01zzdaqbwtt18pcsymzxkqq"
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const isValid = verifyPaddleWebhook(req.body) // use assinatura PGP
  // if (!isValid) return res.status(400).end("Invalid signature")

  console.log(req.body)
  console.log("#################")
  req.body.data.items.map((item: Subscription) => console.log(item))

  const subscription: Subscription = req.body.data.items[0]
  const paddleSubscription: PaddleWebhook = req.body.data

  switch (req.body.event_type) {
    case "subscription.created":
      await createSubscription({
        userId: paddleSubscription.data.custom_data.userId,
        planPeriodId: "851d2ad8-5abf-47a1-98e0-289aaa11285e",
        renewsAt: new Date(paddleSubscription.data.next_billed_at),
        status: subscription.status as
          | "trial"
          | "active"
          | "past_due"
          | "canceled",
        cancelAtPeriodEnd: false, // Que informação devo usar pra popular isso?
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
