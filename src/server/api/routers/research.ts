import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { getResearch } from "@/server/api/use-cases/research/get-research"
import { z } from "zod"

export const contentRouter = createTRPCRouter({
  analyze: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => getResearch(input.query)),
})
