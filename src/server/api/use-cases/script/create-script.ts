import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { CreateScriptInput } from "@/types/script"
import { encrypt } from "@/utils/encryption"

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
      throw new Error("Failed to create script")
    })

  return { success: true, id: result[0]?.id }
}
