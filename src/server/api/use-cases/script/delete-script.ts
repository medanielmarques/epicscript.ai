import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { and, eq } from "drizzle-orm"

export async function deleteScript({
  userId,
  id,
}: {
  userId: string
  id: string
}) {
  await db
    .delete(scripts)
    .where(and(eq(scripts.userId, userId), eq(scripts.id, id)))
    .catch((error) => {
      console.error("Error deleting script:", error)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to delete script",
      })
    })

  return { success: true }
}
