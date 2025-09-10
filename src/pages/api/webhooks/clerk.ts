import { env } from "@/env"
import { db } from "@/server/db"
import { creditLedger, users } from "@/server/db/schema"
import { createClerkClient } from "@clerk/backend"
import { eq } from "drizzle-orm"
import { NextApiRequest, NextApiResponse } from "next"
import getRawBody from "raw-body"
import { Webhook } from "svix"

type EventType = "user.created" | "user.updated" | "user.deleted"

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

      await db.transaction(async (tx) => {
        await tx
          .insert(users)
          .values({
            id,
            email,
            name,
            avatarUrl,
          })
          .onConflictDoUpdate({
            target: [users.id],
            set: {
              email,
              name,
              avatarUrl,
            },
          })

        if (eventType === "user.created") {
          await tx.insert(creditLedger).values({
            userId: id,
            delta: 1,
            reason: "trial_start",
          })
        }
      })

      res.status(200).json({ message: "User created" })
    }

    if (eventType === "user.deleted") {
      const id = body.data.id

      await db.transaction(async (tx) => {
        const user = await tx.query.users.findFirst({
          where: eq(users.id, id),
        })

        if (!user) {
          throw new Error("User not found")
        }

        await tx
          .update(creditLedger)
          .set({ formerUserId: id })
          .where(eq(creditLedger.userId, id))

        await tx.delete(users).where(eq(users.id, id))
      })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Internal server error" })
  }
}
