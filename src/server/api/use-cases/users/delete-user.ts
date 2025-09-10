import { db } from "@/server/db"
import { creditLedger, users } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function deleteUser(id: string) {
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
