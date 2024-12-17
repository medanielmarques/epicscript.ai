import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { analyzeScriptAndSaveCard } from "@/server/api/use-cases/card/analyze-script-and-save-card"
import { deleteCard } from "@/server/api/use-cases/card/delete-card"
import { getCards } from "@/server/api/use-cases/card/get-cards"
import { regenerateCard } from "@/server/api/use-cases/card/regenerate-card"
import { updateCard } from "@/server/api/use-cases/card/update-card"
import { z } from "zod"

export const cardRouter = createTRPCRouter({
  analyzeScriptAndSaveCard: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        query: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.userId, "card.analyzeScriptAndSaveCard")
      return analyzeScriptAndSaveCard({
        userId: ctx.userId,
        scriptId: input.scriptId,
        query: input.query,
      })
    }),

  get: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.userId, "card.get")
      return getCards(input.scriptId)
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.any().optional(),
        isCollapsed: z.boolean().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.userId, "card.update")
      return updateCard(input.id, input.content, input.isCollapsed)
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.userId, "card.delete")
      return deleteCard(input.id)
    }),

  regenerate: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.userId, "card.regenerate")
      return regenerateCard(input.id)
    }),
})
