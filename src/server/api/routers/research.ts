import { env } from "@/env"
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import OpenAI from "openai"
import { z } from "zod"

export const researchRouter = createTRPCRouter({
  openaiapi: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      console.log("input", input)

      if (1 === 1) {
        return {
          content:
            "Hello lore ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos. Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos.",
        }
      }

      const openai = new OpenAI({
        apiKey: env.OPENAI_API_KEY,
      })

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini-2024-07-18",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful research assistant. Provide clear, accurate information about the topic.",
          },
          {
            role: "user",
            content: input.query,
          },
        ],
        temperature: 0.7,
        max_tokens: 100,
      })

      return {
        content: response.choices[0]?.message?.content || "",
      }
    }),
})
