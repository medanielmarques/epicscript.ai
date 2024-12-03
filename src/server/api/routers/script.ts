import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { getScriptAnalysis } from "@/server/api/use-cases/script/get-script-analysis"
import { z } from "zod"

export const scriptRouter = createTRPCRouter({
  analyze: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => getScriptAnalysis(input.query)),
})
