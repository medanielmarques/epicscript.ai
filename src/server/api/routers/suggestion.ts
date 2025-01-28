import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { generateSuggestion } from "@/server/api/use-cases/suggestion/generate-suggestion"
import { z } from "zod"

export const suggestionRouter = createTRPCRouter({
  generate: protectedProcedure
    .input(z.object({ text: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "suggestion.generate")
      return generateSuggestion(input.text)
    }),
})
