import { env } from "@/env"
import { deleteUser } from "@/server/api/use-cases/users/delete-user"
import { upsertUser } from "@/server/api/use-cases/users/upsert-user"
import { NextApiRequest, NextApiResponse } from "next"
import getRawBody from "raw-body"
import { Webhook } from "svix"

export type EventType = "user.created" | "user.updated" | "user.deleted"

type ClerkUserData = {
  id: string
  email_addresses?: Array<{ email_address: string }>
  first_name?: string
  last_name?: string
  image_url?: string
}

type WebhookEvent = {
  data: ClerkUserData
  type: EventType
}

type ValidatedWebhook = {
  body: ClerkUserData
  eventType: EventType
}

const SUPPORTED_EVENT_TYPES: EventType[] = [
  "user.created",
  "user.updated",
  "user.deleted",
]

function buildUserName(firstName?: string, lastName?: string): string | null {
  const parts = [firstName, lastName].filter(Boolean)

  const hasValidParts = parts.length > 0
  const fullName = parts.join(" ")

  return hasValidParts ? fullName : null
}

function extractUserData(userData: ClerkUserData) {
  return {
    id: userData.id,
    email: userData.email_addresses?.[0]?.email_address || "",
    name: buildUserName(userData.first_name, userData.last_name),
    avatarUrl: userData.image_url || null,
  }
}

async function validateWebhook(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<ValidatedWebhook> {
  const svixId = req.headers["svix-id"] as string
  const svixTimestamp = req.headers["svix-timestamp"] as string
  const svixSignature = req.headers["svix-signature"] as string

  if (!svixId || !svixTimestamp || !svixSignature) {
    res.status(400).json({ error: "Missing Svix headers" })
    throw new Error("Missing Svix headers")
  }

  const webhook = new Webhook(env.CLERK_WEBHOOK_SECRET)
  const payload = (await getRawBody(req)).toString("utf8")

  const event = webhook.verify(payload, {
    "svix-id": svixId,
    "svix-timestamp": svixTimestamp,
    "svix-signature": svixSignature,
  }) as WebhookEvent

  return {
    body: event.data,
    eventType: event.type,
  }
}

async function handleUserUpsert(
  userData: ClerkUserData,
  eventType: "user.created" | "user.updated",
) {
  const userInfo = extractUserData(userData)

  await upsertUser({
    ...userInfo,
    eventType,
  })
}

async function handleUserDeletion(userData: ClerkUserData) {
  await deleteUser(userData.id)
}

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" })
    }

    const { body, eventType } = await validateWebhook(req, res)

    if (!SUPPORTED_EVENT_TYPES.includes(eventType)) {
      return res.status(400).json({ error: "Unsupported event type" })
    }

    switch (eventType) {
      case "user.created":
      case "user.updated":
        await handleUserUpsert(body, eventType)
        return res.status(200).json({
          message: `User ${eventType === "user.created" ? "created" : "updated"}`,
        })

      case "user.deleted":
        await handleUserDeletion(body)
        return res.status(200).json({ message: "User deleted" })

      default:
        return res.status(400).json({ error: "Unhandled event type" })
    }
  } catch (error) {
    console.error("Webhook error:", error)
    return res.status(500).json({ error: "Internal server error" })
  }
}
