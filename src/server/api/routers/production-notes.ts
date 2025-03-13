import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { deleteProductionNotes } from "@/server/api/use-cases/production-notes/delete-production-notes"
import { getProductionNotes } from "@/server/api/use-cases/production-notes/get-production-notes"
import { upsertProductionNotes } from "@/server/api/use-cases/production-notes/upsert-production-notes"
import { z } from "zod"

export const productionNotesRouter = createTRPCRouter({
  upsert: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        context: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await checkRateLimit(ctx.user.id, "production-notes.create")
      return upsertProductionNotes(input)
    }),

  get: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "production-notes.get")
      return getProductionNotes(input)
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "production-notes.delete")
      return deleteProductionNotes(input)
    }),
})
