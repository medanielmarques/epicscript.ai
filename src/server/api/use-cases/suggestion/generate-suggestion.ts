import { env } from "@/env"
import { OpenAI } from "openai"

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
})

export async function generateSuggestion(text: string) {
  try {
    if (process.env.NODE_ENV === "development") {
      return {
        success: true,
        suggestion:
          "This is a test suggestion for a longer paragraph that is more natural and relevant to the current paragraph. It should be longer and more detailed. And it should be a good suggestion for the current paragraph.",
      }
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini-2024-07-18",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful writing assistant. Given the current paragraph, provide a natural continuation that maintains the same style and context. Keep the suggestion concise and relevant.",
        },
        {
          role: "user",
          content: `Continue this paragraph naturally: "${text}"`,
        },
      ],
    })

    return {
      success: true,
      suggestion: completion.choices[0]?.message?.content || "",
    }
  } catch (error) {
    console.error("Error generating suggestion:", error)
    throw error
  }
}
