import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { askAI } from "@/server/api/use-cases/ask-ai"
import { TRPCError } from "@trpc/server"
import { z } from "zod"

// Enum para os tipos de enhancement
export const EnhancementType = {
  SUMMARIZE: "SUMMARIZE",
  SIMPLIFY: "SIMPLIFY",
  MAKE_LONGER: "MAKE_LONGER",
  ANALYZE: "ANALYZE",
} as const

// Enum para os estilos de simplificação
export const SimplificationStyle = {
  FUNNY: "FUNNY",
  CASUAL: "CASUAL",
  BOLD: "BOLD",
  PERSUASIVE: "PERSUASIVE",
  EARNEST: "EARNEST",
} as const

// Enum para os tipos de análise
export const AnalysisType = {
  MORE_DEPTH: "MORE_DEPTH",
  OPPOSING_ARGUMENT: "OPPOSING_ARGUMENT",
} as const

export const aiRouter = createTRPCRouter({
  ask: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1).max(1000),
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
          EnhancementType.ANALYZE,
        ]),
        style: z
          .enum([
            SimplificationStyle.FUNNY,
            SimplificationStyle.CASUAL,
            SimplificationStyle.BOLD,
            SimplificationStyle.PERSUASIVE,
            SimplificationStyle.EARNEST,
          ])
          .optional(), // Opcional pois só é usado com SIMPLIFY
        analysisType: z
          .enum([AnalysisType.MORE_DEPTH, AnalysisType.OPPOSING_ARGUMENT])
          .optional(), // Opcional pois só é usado com ANALYZE
        selection: z.object({
          from: z.number(),
          to: z.number(),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await checkRateLimit(ctx.user.id, "ai.enhance")
      try {
        const response = await askAI({
          text: input.text,
          type: input.type as keyof typeof EnhancementType,
          style: input.style as keyof typeof SimplificationStyle,
          analysisType: input.analysisType as keyof typeof AnalysisType,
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
