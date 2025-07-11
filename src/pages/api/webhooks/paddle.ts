import type { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const isValid = verifyPaddleWebhook(req.body) // use assinatura PGP
  // if (!isValid) return res.status(400).end("Invalid signature")

  console.log(req.body)

  switch (req.body.event_type) {
    case "subscription_created":
      // Crie subscription no DB
      // Adicione créditos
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
