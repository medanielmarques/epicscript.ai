import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { askAI } from "@/server/api/use-cases/ask-ai"
import { TRPCError } from "@trpc/server"
import { z } from "zod"

// Enum para os tipos de enhancement
export const EnhancementType = {
  SUMMARIZE: "summarize",
  SIMPLIFY: "simplify",
  MAKE_LONGER: "make_longer",
} as const

// Enum para os estilos de simplificação
export const SimplificationStyle = {
  FUNNY: "funny",
  CASUAL: "casual",
  BOLD: "bold",
  PERSUASIVE: "persuasive",
  EARNEST: "earnest",
  MORE_DEPTH: "more_depth",
  OPPOSING_ARGUMENT: "opposing_argument",
} as const

export const aiRouter = createTRPCRouter({
  ask: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1).max(4000),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await checkRateLimit(ctx.user.id, "ai.ask")
      try {
        const response = await askAI({
          prompt: input.prompt,
          userId: ctx.user.id,
        })

        return {
          content: response,
        }
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Error processing your request",
        })
      }
    }),

  enhance: protectedProcedure
    .input(
      z.object({
        text: z.string().min(1).max(4000),
        type: z.enum([
          EnhancementType.SUMMARIZE,
          EnhancementType.SIMPLIFY,
          EnhancementType.MAKE_LONGER,
        ]),
        style: z
          .enum([
            SimplificationStyle.FUNNY,
            SimplificationStyle.CASUAL,
            SimplificationStyle.BOLD,
            SimplificationStyle.PERSUASIVE,
            SimplificationStyle.EARNEST,
            SimplificationStyle.MORE_DEPTH,
            SimplificationStyle.OPPOSING_ARGUMENT,
          ])
          .optional(), // Opcional pois só é usado em alguns tipos
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await checkRateLimit(ctx.user.id, "ai.enhance")
      try {
        const response = await askAI({
          text: input.text,
          type: input.type,
          style: input.style,
          userId: ctx.user.id,
        })

        return {
          content: response,
        }
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Error processing your request",
        })
      }
    }),
})
