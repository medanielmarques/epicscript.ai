import { env } from "@/env"
import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import type { WritingStyle } from "@/types/script"

type UpdateScriptContextParams = {
  scriptId: string
  instructions?: string
  category?: string
  writingStyle?: WritingStyle
  showQuestions?: boolean
  userId: string
}

export async function updateScriptContext({
  scriptId,
  instructions,
  category,
  writingStyle,
  showQuestions,
  userId,
}: UpdateScriptContextParams) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const [context] = await db
    .insert(scriptContext)
    .values({
      scriptId,
      userId,
      instructions,
      category,
      writingStyle,
      showQuestions,
    })
    .onConflictDoUpdate({
      target: [scriptContext.scriptId],
      set: {
        instructions,
        category,
        writingStyle,
        showQuestions,
      },
    })
    .returning()

  return context
}
