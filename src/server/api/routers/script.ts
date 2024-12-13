import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { analyzeScript } from "@/server/api/use-cases/script/analyze-script"
import { createScript } from "@/server/api/use-cases/script/create-script"
import { getAllScripts } from "@/server/api/use-cases/script/get-all-scripts"
import { getScript } from "@/server/api/use-cases/script/get-script"
import { updateScript } from "@/server/api/use-cases/script/update-script"
import { z } from "zod"

export const scriptRouter = createTRPCRouter({
  analyze: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        query: z.string(),
      }),
    )
    .mutation(async ({ input }) => analyzeScript(input.id, input.query)),

  create: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        title: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => createScript(input)),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        content: z.record(z.any()).optional(),
      }),
    )
    .mutation(async ({ input }) => updateScript(input)),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => getScript(input.id)),

  getAll: protectedProcedure.query(async ({ ctx }) => {
    return getAllScripts(ctx.userId)
  }),
})
