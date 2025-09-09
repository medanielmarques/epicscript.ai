import { db } from "@/server/db"
import { creditLedger, users } from "@/server/db/schema"
import { NextApiRequest, NextApiResponse } from "next"

const eventTypes = ["user.created", "user.updated", "user.deleted"]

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

  if (eventTypes.includes(body.type)) {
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

      await tx.insert(creditLedger).values({
        userId: id,
        delta: 1,
        reason: "trial_start",
      })
    })

    res.status(200).json({ message: "User created" })
  }

  res.status(400).json({ message: "Invalid event type" })
}
