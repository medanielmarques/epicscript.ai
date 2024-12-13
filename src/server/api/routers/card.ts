import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { createCard } from "@/server/api/use-cases/card/create-card"
import { deleteCard } from "@/server/api/use-cases/card/delete-card"
import { getCards } from "@/server/api/use-cases/card/get-cards"
import { regenerateCard } from "@/server/api/use-cases/card/regenerate-card"
import { updateCard } from "@/server/api/use-cases/card/update-card"
import { z } from "zod"

export const cardRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        content: z.any(),
        analyzedParagraph: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) =>
      createCard({
        userId: ctx.userId,
        scriptId: input.scriptId,
        content: input.content,
        analyzedParagraph: input.analyzedParagraph,
      }),
    ),

  get: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input }) => getCards(input.scriptId)),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.any().optional(),
        isCollapsed: z.boolean().optional(),
      }),
    )
    .mutation(async ({ input }) =>
      updateCard(input.id, input.content, input.isCollapsed),
    ),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => deleteCard(input.id)),

  regenerate: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => regenerateCard(input.id)),
})
