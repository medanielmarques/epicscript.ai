import { env } from "@/env"
import { ANALYZE_SCRIPT_SYSTEM_PROMPT } from "@/server/api/llm/prompts/analyze-script-prompt"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"
import OpenAI from "openai"

export async function getScriptAnalysisFromAI(query: string) {
  const openai = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  })

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-nano-2025-04-14",
    messages: [
      {
        role: "system",
        content:
          ANALYZE_SCRIPT_SYSTEM_PROMPT +
          "\nRespond with only the JSON object, no markdown formatting or code blocks.",
      },
      {
        role: "user",
        content: query,
      },
    ],
    temperature: 0.5,
    max_tokens: 1000,
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error("OpenAI response was empty")
  }

  const cleanContent = content
    .replace(/^```json\n/, "")
    .replace(/^```\n/, "")
    .replace(/\n```$/, "")
    .trim()

  const parsedContent = JSON.parse(cleanContent)
  return scriptResponseSchema.parse(parsedContent)
}
