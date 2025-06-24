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
          "With each season, it deepens its mythos, expanding from small-town mystery to epic interdimensional war. What started as a quiet homage has become a cultural phenomenon that shaped a generation's taste for genre TV.",
      }
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-nano-2025-04-14",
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
