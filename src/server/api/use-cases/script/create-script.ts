import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { CreateScriptInput } from "@/types/script"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"

export async function createScript({ userId, title }: CreateScriptInput) {
  const encryptedTitle = encrypt(title ?? "")

  const result = await db
    .insert(scripts)
    .values({
      userId,
      title: encryptedTitle,
    })
    .returning({ id: scripts.id })
    .catch((error) => {
      console.error("Error creating script:", error)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create script",
      })
    })

  return { success: true, id: result[0]?.id }
}
