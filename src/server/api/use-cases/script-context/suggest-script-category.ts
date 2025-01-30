import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { ScriptCategory } from "@/types/script"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

const CATEGORIES = [
  "Storytelling",
  "Educational",
  "Tutorial",
  "Review",
  "News Commentary",
  "Entertainment",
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
      .set({ category: "Storytelling" })
      .where(eq(scriptContext.scriptId, scriptId))

    return
  }

  try {
    const prompt = `
      You are a content creator and script writer. You will help write scripts for videos.
      You will be given a set of instructions and you will need to suggest a category for the script.
      The category should be one of the following: ${CATEGORIES.join(", ")}.
      Instructions: ${instructions}

      If the instructions are not clear, return "Storytelling".
    `

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini-2024-07-18",
      messages: [
        {
          role: "system",
          content:
            "You are a content creator and script writer. You will help write scripts for videos.",
        },
        {
          role: "user",
          content: prompt,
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
