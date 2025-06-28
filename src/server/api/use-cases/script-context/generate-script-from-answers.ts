import { anthropic } from "@/server/api/llm/anthropic-client"
import { generateScriptFromAnswersPrompt } from "@/server/api/llm/prompts/generate-script-from-answers-prompt"
import { generateScriptFromAnswersMock } from "@/server/api/mocks/generate-script-from-answers-mock"
import { type WritingStyle } from "@/types/script"
import { TRPCError } from "@trpc/server"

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
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 700,
    })

    // Extract text content from Anthropic response
    const textContent = response.content
      .filter((block) => block.type === "text")
      .map((block) => (block as any).text)
      .join("")

    if (!textContent) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Failed to generate script - No content returned from Anthropic",
      })
    }

    try {
      // Extract title and script content
      const titleMatch = textContent.match(/TITLE:\s*(.+?)(?:\n|---SCRIPT---)/s)
      const title = titleMatch?.[1]?.trim() || "Generated Script"

      // Extract script content after ---SCRIPT---
      const scriptParts = textContent.split("---SCRIPT---")
      const scriptContent =
        scriptParts.length > 1 ? scriptParts[1] || "" : textContent

      // Split content by paragraph delimiter
      const paragraphs = scriptContent
        .split("---PARAGRAPH---")
        .map((paragraph) => paragraph.trim())
        .filter((paragraph) => paragraph.length > 0)

      if (paragraphs.length === 0) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate script - No paragraphs found",
        })
      }

      return {
        paragraphs: paragraphs,
      }
    } catch (parseError) {
      console.error("Failed to parse Anthropic response:", textContent)
      console.error("Parse error:", parseError)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate script - Could not parse response",
      })
    }
  } catch (error) {
    console.error("Error in generateScriptFromAnswers:", error)
    throw error
  }
}
