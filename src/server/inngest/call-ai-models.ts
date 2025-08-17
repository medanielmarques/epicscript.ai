import { anthropic } from "@/server/api/llm/anthropic-client"
import { openai } from "@/server/api/llm/openai"
import { ChatCompletionMessageParam } from "openai/resources/chat/completions"

export async function callMiniModel(prompt: string): Promise<string> {
  const messages: ChatCompletionMessageParam[] = [
    { role: "user", content: prompt },
  ]

  const res = await openai.chat.completions.create({
    model: "gpt-4.1-nano-2025-04-14",
    messages,
  })

  return res.choices[0]?.message.content ?? "<empty>"
}

export async function callFlagshipModel(prompt: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: "claude-4-sonnet-20250514",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 1000,
  })

  const textBlocks = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")

  return textBlocks
}
