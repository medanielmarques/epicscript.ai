import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { CreateScriptInput } from "@/types/script"

export async function createScript({ userId, title }: CreateScriptInput) {
  await db
    .insert(scripts)
    .values({
      userId,
      title,
    })
    .catch((error) => {
      console.error("Error creating script:", error)
      throw new Error("Failed to create script")
    })

  return { success: true }
}
