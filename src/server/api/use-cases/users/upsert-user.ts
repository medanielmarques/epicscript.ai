import { EventType } from "@/pages/api/webhooks/clerk"
import { db } from "@/server/db"
import { creditLedger, users } from "@/server/db/schema"

export async function upsertUser({
  id,
  email,
  name,
  avatarUrl,
  eventType,
}: {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  eventType: EventType
}) {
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
}
