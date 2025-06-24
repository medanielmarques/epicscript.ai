import { env } from "@/env"
import { askAIMock } from "@/server/api/mocks/ask-ai-mock"
import {
  AnalysisType,
  EnhancementType,
  SimplificationStyle,
} from "@/server/api/routers/ai"
import { TRPCError } from "@trpc/server"
import { OpenAI } from "openai"

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
})

// Constantes para limites de tokens
const MAX_INPUT_TOKENS = 1000
const MAX_OUTPUT_TOKENS = 1000

type AskAIParams = {
  prompt?: string
  text?: string
  type?: keyof typeof EnhancementType
  style?: keyof typeof SimplificationStyle
  analysisType?: keyof typeof AnalysisType
  userId: string
}

const getEnhancementPrompt = (
  text: string,
  type: keyof typeof EnhancementType,
  style?: keyof typeof SimplificationStyle,
  analysisType?: keyof typeof AnalysisType,
): string => {
  switch (type) {
    case "SUMMARIZE":
      return `Summarize the following text in a clear and concise way, keeping the main points:\n\n${text}`
    case "SIMPLIFY":
      const stylePrompt = style ? `Use a ${style.toLowerCase()} tone to` : ""
      return `${stylePrompt} Simplify the following text, keeping the main message but using more accessible language:\n\n${text}`
    case "MAKE_LONGER":
      return `Expand the following text, adding more details and relevant examples:\n\n${text}. But it should still be only one paragraph worth of text`
    case "ANALYZE":
      switch (analysisType) {
        case "MORE_DEPTH":
          return `Analyze the following text in depth, exploring its nuances, implications, and providing a detailed examination:\n\n${text}`
        case "OPPOSING_ARGUMENT":
          return `Present a well-reasoned opposing argument to the following text, considering different perspectives and potential counterpoints:\n\n${text}`
        default:
          return text
      }
    default:
      return text
  }
}

export const askAI = async ({
  prompt,
  text,
  type,
  style,
  analysisType,
  userId,
}: AskAIParams): Promise<string> => {
  if (env.NODE_ENV === "development" || Boolean(env.IS_E2E_TEST)) {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    return askAIMock({ prompt, text, type, style, analysisType, userId })
  }

  // Limita o tamanho do input
  const finalPrompt = type
    ? getEnhancementPrompt(
        text?.slice(0, MAX_INPUT_TOKENS) ?? "",
        type,
        style,
        analysisType,
      )
    : prompt?.slice(0, MAX_INPUT_TOKENS)

  if (!finalPrompt) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Invalid prompt",
    })
  }

  try {
    const completion = await openai.chat.completions.create({
      messages: [{ role: "user", content: finalPrompt }],
      model: "gpt-4.1-nano-2025-04-14",
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.7,
      user: userId,
    })

    return (
      completion.choices[0]?.message?.content ?? "Couldn't generate a response"
    )
  } catch (error) {
    console.error("Error calling OpenAI:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Error processing your request",
    })
  }
}
