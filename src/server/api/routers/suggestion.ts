import { env } from "@/env"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { OpenAI } from "openai"
import { z } from "zod"

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
})

export const suggestionRouter = createTRPCRouter({
  generate: protectedProcedure
    .input(z.object({ text: z.string() }))
    .mutation(async ({ input }) => {
      if (process.env.NODE_ENV === "development") {
        return {
          suggestion: "This is a test suggestion",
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
            content: `Continue this paragraph naturally: "${input.text}"`,
          },
        ],
      })

      return {
        suggestion: completion.choices[0]?.message?.content || "",
      }
    }),
})
