import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"
import { eq } from "drizzle-orm"

type UpdateScriptInput = {
  id: string
  title?: string
  content?: Record<string, any>
}

export async function updateScript({ id, title, content }: UpdateScriptInput) {
  try {
    const updateData: Record<string, any> = {}

    if (title) {
      updateData.title = encrypt(title)
    }

    if (content) {
      updateData.content = encrypt(JSON.stringify(content))
    }

    const updatedScript = await db
      .update(scripts)
      .set(updateData)
      .where(eq(scripts.id, id))

    return updatedScript
  } catch (error) {
    console.error("Error updating script:", error)
    throw new Error("Failed to update script")
  }
}
