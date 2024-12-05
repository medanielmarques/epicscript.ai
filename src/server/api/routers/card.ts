import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { getCards } from "@/server/api/use-cases/card/get-cards"
import { z } from "zod"

export const cardRouter = createTRPCRouter({
  get: publicProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input }) => getCards(input.scriptId)),
})
