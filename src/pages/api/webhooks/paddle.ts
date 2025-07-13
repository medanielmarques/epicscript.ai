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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const isValid = verifyPaddleWebhook(req.body) // use assinatura PGP
  // if (!isValid) return res.status(400).end("Invalid signature")

  console.log(req.body)
  console.log("#################")
  req.body.data.items.map((item: Subscription) => console.log(item))

  const subscription: Subscription = req.body.data.items.map(
    (item: Subscription) => item,
  )[0]

  switch (req.body.event_type) {
    case "subscription_created":
      // Crie subscription no DB
      // Adicione créditos
      // Criar um use case pra isso
      // Como pegar o id do usuário aqui? Olhar [trpc].ts file

      await db.insert(subscriptions).values({
        planPeriodId: subscription.plan_period_id,
        userId: req.body.user_id,
        planId: subscription.plan_id,
        priceId: subscription.price_id,
        currency: req.body.currency,
        amount: req.body.amount,
        interval: req.body.interval,
        status: req.body.status,
      })

      await db.insert(creditLedger).values({
        delta: 30,
        reason: "subscription_renewal", // or creation. should be subscription_creation_or_renewal
        userId: req.body.user_id,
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
