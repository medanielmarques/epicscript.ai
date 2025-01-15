import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { getScriptContext } from "@/server/api/use-cases/script-context/get-script-context"
import { updateScriptContext } from "@/server/api/use-cases/script-context/update-script-context"
import { z } from "zod"

export const scriptContextRouter = createTRPCRouter({
  get: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
      }),
    )
    .query(async ({ input }) => {
      return getScriptContext(input.scriptId)
    }),

  update: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        instructions: z.string().optional(),
        category: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      return updateScriptContext({
        scriptId: input.scriptId,
        instructions: input.instructions,
        category: input.category,
      })
    }),
})
