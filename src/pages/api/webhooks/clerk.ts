import { env } from "@/env"
import { deleteUser } from "@/server/api/use-cases/users/delete-user"
import { upsertUser } from "@/server/api/use-cases/users/upsert-user"
import { NextApiRequest, NextApiResponse } from "next"
import getRawBody from "raw-body"
import { Webhook } from "svix"

export type EventType = "user.created" | "user.updated" | "user.deleted"

const eventTypes: EventType[] = ["user.created", "user.updated", "user.deleted"]

function getName(firstName: string, lastName: string) {
  if (firstName && lastName) {
    return `${firstName} ${lastName}`
  }

  if (firstName) {
    return firstName
  }

  if (lastName) {
    return lastName
  }

  return null
}

export const config = {
  api: {
    bodyParser: false,
  },
}

async function validateWebhook(req: NextApiRequest, res: NextApiResponse) {
  const svixId = req.headers["svix-id"] as string
  const svixTimestamp = req.headers["svix-timestamp"] as string
  const svixSignature = req.headers["svix-signature"] as string

  if (!svixId || !svixTimestamp || !svixSignature) {
    res.status(400).json({ error: "Missing Svix headers" })
  }

  const webhook = new Webhook(env.CLERK_WEBHOOK_SECRET)

  const payload = (await getRawBody(req)).toString("utf8")

  const event = webhook.verify(payload, {
    "svix-id": svixId,
    "svix-timestamp": svixTimestamp,
    "svix-signature": svixSignature,
  }) as any

  return { body: event.data, eventType: event.type }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    if (req.method !== "POST") return res.status(405).end()

    const { body, eventType } = await validateWebhook(req, res)

    if (!eventTypes.includes(eventType)) {
      res.status(400).json({ message: "Invalid event type" })
    }

    if (eventType === "user.created" || eventType === "user.updated") {
      const id = body.id
      const email = body.email_addresses?.[0]?.email_address || ""
      const name = getName(body.first_name, body.last_name)
      const avatarUrl = body.image_url || null

      await upsertUser({
        id,
        email,
        name,
        avatarUrl,
        eventType,
      })

      res.status(200).json({ message: "User created" })
    }

    if (eventType === "user.deleted") {
      const id = body.id
      await deleteUser(id)

      res.status(200).json({ message: "User deleted" })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Internal server error" })
  }
}
