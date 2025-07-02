import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "@/server/api/trpc"
import { changeScriptParentFolder } from "@/server/api/use-cases/script/change-script-parent-folder"
import { createScript } from "@/server/api/use-cases/script/create-script"
import { deleteScript } from "@/server/api/use-cases/script/delete-script"
import { generateScript } from "@/server/api/use-cases/script/generate-script"
import { getScript } from "@/server/api/use-cases/script/get-script"
import { updateScript } from "@/server/api/use-cases/script/update-script"
import { z } from "zod"

export const scriptRouter = createTRPCRouter({
  // Create a script line in the DB
  create: protectedProcedure
    .input(z.object({ title: z.string().optional(), folderId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "script.create")
      return createScript({
        userId: ctx.user.id,
        ...input,
      })
    }),

  // Generate a script with AI
  generate: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await checkRateLimit(ctx.user.id, "script.generate")
      return generateScript({ ...input, userId: ctx.user.id })
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        content: z.record(z.any()).optional(),
        isSidebarCollapsed: z.boolean().optional(),
        status: z.string().optional(),
        isPublic: z.boolean().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "script.update")
      return updateScript(input)
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.id) {
        await checkRateLimit(ctx.user.id, "script.get")
      }
      return getScript(input.id, ctx.user?.id)
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "script.delete")
      return deleteScript({ userId: ctx.user.id, ...input })
    }),

  changeParentFolder: protectedProcedure
    .input(z.object({ scriptId: z.string(), folderId: z.string().nullable() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "script.changeParentFolder")
      return changeScriptParentFolder(input)
    }),
})
