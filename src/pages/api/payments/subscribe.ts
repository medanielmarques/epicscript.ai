import type { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { planId } = JSON.parse(req.body)

  console.log("planId", planId)

  // 1. Opcional: identifique o usuário logado (via session, token, etc.)
  const userId = "test@test.com"

  console.log("userId", userId)

  // 2. Mapeie o plano interno para o ID real do produto no Paddle
  const paddlePlanId =
    planId === "pri_01jznbwc0g2e5tap56rmpc847r"
      ? "pri_01jznbwc0g2e5tap56rmpc847r"
      : "pri_01jznbwc0g2e5tap56rmpc847r"

  console.log("paddlePlanId", paddlePlanId)

  // 3. Crie a assinatura na API do Paddle
  const response = await fetch(
    "https://sandbox-api.paddle.com/checkout/sessions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PADDLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer: {
          email: "user@email.com",
        },
        items: [{ price_id: paddlePlanId, quantity: 1 }],
        redirect_url: "http://localhost:3000",
        custom_data: {
          userId,
        },
      }),
    },
  )

  console.log("response", response)

  const data = await response.json()

  console.log("data", data)

  return res.status(200).json({ checkout_url: data.data.url })
}
