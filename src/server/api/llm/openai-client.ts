import { env } from "@/env"
import OpenAI from "openai"

import { responseSchema } from "../use-cases/research/types"
import { RESEARCH_SYSTEM_PROMPT } from "./prompts/research-prompt"

export async function getResearchFromOpenAI(query: string) {
  const openai = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  })

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini-2024-07-18",
    messages: [
      {
        role: "system",
        content:
          RESEARCH_SYSTEM_PROMPT +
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
  return responseSchema.parse(parsedContent)
}
