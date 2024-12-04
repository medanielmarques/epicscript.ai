import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { createScript } from "@/server/api/use-cases/script/create-script"
import { getScript } from "@/server/api/use-cases/script/get-script"
import { getScriptAnalysis } from "@/server/api/use-cases/script/get-script-analysis"
import { updateScript } from "@/server/api/use-cases/script/update-script"
import { z } from "zod"

export const scriptRouter = createTRPCRouter({
  analyze: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => getScriptAnalysis(input.query)),

  create: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        title: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => createScript(input)),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        content: z.record(z.any()).optional(),
      }),
    )
    .mutation(async ({ input }) => updateScript(input)),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => getScript(input.id)),
})
