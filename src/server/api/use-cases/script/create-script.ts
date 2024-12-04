import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { CreateScriptInput } from "@/types/script"

export async function createScript({
  userId,
  title,
  content,
}: CreateScriptInput) {
  try {
    await db.insert(scripts).values({
      userId,
      title,
      content,
    })

    return { success: true }
  } catch (error) {
    throw new Error("Failed to save script")
  }
}
