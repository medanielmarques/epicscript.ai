import { anthropic } from "@/server/api/llm/anthropic-client"
import { openai } from "@/server/api/llm/openai"
import { generateScriptFromAnswersPrompt } from "@/server/api/llm/prompts/generate-script-from-answers-prompt"
import { generateScriptFromAnswersMock } from "@/server/api/mocks/generate-script-from-answers-mock"
import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { type WritingStyle } from "@/types/script"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type GenerateScriptInput = {
  scriptId: string
  questionsAndAnswers?: { question: string; answer: string }[]
  writingStyle: WritingStyle
  instructions: string
}

export type GenerateScriptResponse = {
  summary: string
  script: {
    title: string
    paragraphs: string[]
  }
}

export async function generateScriptFromAnswers({
  scriptId,
  questionsAndAnswers,
  writingStyle,
  instructions,
}: GenerateScriptInput) {
  // if (process.env.NODE_ENV === "development") {
  //   await new Promise((resolve) => setTimeout(resolve, 1000))

  //   await db
  //     .update(scriptContext)
  //     .set({ summary: generateScriptFromAnswersMock.summary })
  //     .where(eq(scriptContext.scriptId, scriptId))

  //   return generateScriptFromAnswersMock.script
  // }

  try {
    const prompt = generateScriptFromAnswersPrompt({
      questionsAndAnswers: questionsAndAnswers ?? [],
      writingStyle,
      instructions,
    })

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-nano-2025-04-14",
      messages: [
        {
          role: "system",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    })

    const anthropicResponse = await anthropic.messages.create({
      model: "claude-4-sonnet-20250514",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
      max_tokens: 1000,
    })

    const claudeScript = anthropicResponse?.content?.[0]?.text ?? ""

    if (!claudeScript) {
      throw new Error("Anthropic response was empty")
    }

    console.log("claudeScript", claudeScript)

    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate script - No content returned from OpenAI",
      })
    }

    try {
      const result = JSON.parse(content) as GenerateScriptResponse

      // Validate the response structure
      if (
        !result.summary ||
        !result.script ||
        !result.script.title ||
        !Array.isArray(result.script.paragraphs)
      ) {
        console.error("Invalid response structure:", result)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate script - Invalid response structure",
        })
      }

      await db
        .update(scriptContext)
        .set({
          summary: result.summary,
          updatedAt: new Date(),
        })
        .where(eq(scriptContext.scriptId, scriptId))

      return result.script
    } catch (parseError) {
      console.error("Failed to parse OpenAI response:", content)
      console.error("Parse error:", parseError)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate script - Invalid JSON response",
      })
    }
  } catch (error) {
    console.error("Error in generateScriptFromAnswers:", error)
    throw error
  }
}
