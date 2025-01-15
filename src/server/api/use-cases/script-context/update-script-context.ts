import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function updateScriptContext({
  scriptId,
  instructions,
  category,
}: {
  scriptId: string
  instructions?: string
  category?: string
}) {
  try {
    const existingContext = await db.query.scriptContext.findFirst({
      where: eq(scriptContext.scriptId, scriptId),
    })

    if (existingContext) {
      return await db
        .update(scriptContext)
        .set({
          instructions,
          category,
          updatedAt: new Date(),
        })
        .where(eq(scriptContext.id, existingContext.id))
        .returning()
    }

    return await db
      .insert(scriptContext)
      .values({
        scriptId,
        instructions,
        category,
      })
      .returning()
  } catch (error) {
    console.error("Error updating script context:", error)
    throw error
  }
}
