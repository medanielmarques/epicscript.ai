import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { createCard } from "@/server/api/use-cases/card/create-card"
import { getCards } from "@/server/api/use-cases/card/get-cards"
import { z } from "zod"

export const cardRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({ scriptId: z.string(), content: z.any() }))
    .mutation(async ({ input }) => createCard(input.scriptId, input.content)),

  get: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input }) => getCards(input.scriptId)),
})
