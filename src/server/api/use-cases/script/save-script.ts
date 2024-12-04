import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { SaveScriptInput } from "@/types/script"

export async function saveScript({ userId, title, content }: SaveScriptInput) {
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
