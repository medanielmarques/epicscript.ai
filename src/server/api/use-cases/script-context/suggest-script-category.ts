import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { ScriptCategory } from "@/types/script"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

const CATEGORIES = [
  "General Content",
  "Educational",
  "Tutorial",
  "Review",
  "News Commentary",
  "Interview",
  "Documentary",
  "Vlog",
  "Product Demo",
]

export async function suggestScriptCategory({
  instructions,
  scriptId,
}: {
  instructions: string
  scriptId: string
}) {
  if (process.env.NODE_ENV === "development") {
    await db
      .update(scriptContext)
      .set({ category: "General Content" })
      .where(eq(scriptContext.scriptId, scriptId))

    return
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-nano-2025-04-14",
      messages: [
        {
          role: "system",
          content: `
            You are a content creator and script writer. You will help write scripts for videos.
            You will be given a set of instructions and you will need to suggest a category for the script.
            The category should be one of the following: ${CATEGORIES.join(", ")}.

            Instructions: ${instructions}.
            If the instructions are not clear, return "Educational".
          `,
        },
      ],
    })

    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to suggest script category",
      })
    }

    await db
      .update(scriptContext)
      .set({ category: content as ScriptCategory })
      .where(eq(scriptContext.scriptId, scriptId))
  } catch (error) {
    throw error
  }
}
