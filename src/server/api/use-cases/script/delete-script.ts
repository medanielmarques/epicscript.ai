import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function deleteScript(id: string) {
  await db
    .delete(scripts)
    .where(eq(scripts.id, id))
    .catch((error) => {
      console.error("Error deleting script:", error)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to delete script",
      })
    })

  return { success: true }
}
