import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { eq } from "drizzle-orm"

type UpdateScriptInput = {
  id: string
  title?: string
  content?: string
}

export async function updateScript({ id, title, content }: UpdateScriptInput) {
  try {
    const updatedScript = await db
      .update(scripts)
      .set({
        ...(title && { title }),
        ...(content && { content: JSON.parse(content) }),
      })
      .where(eq(scripts.id, id))

    return updatedScript
  } catch (error) {
    console.error("Error updating script:", error)
    throw new Error("Failed to update script")
  }
}
