import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import type { WritingStyle } from "@/types/script"
import { eq } from "drizzle-orm"

type UpdateScriptContextParams = {
  scriptId: string
  instructions?: string
  category?: string
  writingStyle?: WritingStyle
}

export async function updateScriptContext({
  scriptId,
  instructions,
  category,
  writingStyle,
}: UpdateScriptContextParams) {
  const [context] = await db
    .select()
    .from(scriptContext)
    .where(eq(scriptContext.scriptId, scriptId))

  if (!context) {
    const [newContext] = await db
      .insert(scriptContext)
      .values({
        scriptId,
        instructions,
        category,
        writingStyle,
      })
      .returning()

    return newContext
  }

  const [updatedContext] = await db
    .update(scriptContext)
    .set({
      instructions: instructions ?? context.instructions,
      category: category ?? context.category,
      writingStyle: writingStyle ?? context.writingStyle,
      updatedAt: new Date(),
    })
    .where(eq(scriptContext.scriptId, scriptId))
    .returning()

  return updatedContext
}
