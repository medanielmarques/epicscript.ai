import { db } from "@/server/db"
import { creditLedger, users } from "@/server/db/schema"
import { eq } from "drizzle-orm"
import { NextApiRequest, NextApiResponse } from "next"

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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { body } = req

  const eventType: EventType = body.type

  if (!eventTypes.includes(eventType)) {
    res.status(400).json({ message: "Invalid event type" })
  }

  if (eventType === "user.created" || eventType === "user.updated") {
    const id = body.data.id
    const email = body.data.email_addresses[0].email_address
    const name = getName(body.data.first_name, body.data.last_name)
    const avatarUrl = body.data.image_url || null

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
}
