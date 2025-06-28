import { anthropic } from "@/server/api/llm/anthropic-client"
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

    const response = await anthropic.messages.create({
      model: "claude-4-sonnet-20250514",
      messages: [{ role: "user", content: "hello world" }],
      temperature: 0.7,
      max_tokens: 5,
    })

    console.log("response", response)

    // Extract text content from Anthropic response
    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("")

    console.log("textContent", textContent)

    if (!textContent) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Failed to generate script - No content returned from Anthropic",
      })
    }

    try {
      // Remove markdown code blocks if present
      const result = textContent
        .replace(/^```json\s*/, "")
        .replace(/\s*```$/, "")
        .trim()

      // // Validate the response structure
      // if (
      //   !result.summary ||
      //   !result.script ||
      //   !result.script.title ||
      //   !Array.isArray(result.script.paragraphs)
      // ) {
      //   console.error("Invalid response structure:", result)
      //   throw new TRPCError({
      //     code: "INTERNAL_SERVER_ERROR",
      //     message: "Failed to generate script - Invalid response structure",
      //   })
      // }

      // await db
      //   .update(scriptContext)
      //   .set({
      //     summary: result.summary,
      //     updatedAt: new Date(),
      //   })
      //   .where(eq(scriptContext.scriptId, scriptId))

      return {
        summary: "hello world",
        title: "hello world",
        paragraphs: [result],
      }
    } catch (parseError) {
      console.error("Failed to parse Anthropic response:", textContent)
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
