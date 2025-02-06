import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { changeFolderParentFolder } from "@/server/api/use-cases/folders/change-folder-parent-folder"
import { createFolder } from "@/server/api/use-cases/folders/create-folder"
import { deleteFolder } from "@/server/api/use-cases/folders/delete-folder"
import { getFolderContent } from "@/server/api/use-cases/folders/get-folder-content"
import { updateFolder } from "@/server/api/use-cases/folders/update-folder"
import { z } from "zod"

export const foldersRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        parentId: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return createFolder({
        ...input,
        userId: ctx.user.id,
      })
    }),

  getFolderContent: protectedProcedure
    .input(z.object({ folderId: z.string() }))
    .query(async ({ input, ctx }) => {
      return getFolderContent({
        userId: ctx.user.id,
        ...input,
      })
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        parentId: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      return updateFolder(input)
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      return deleteFolder(input)
    }),

  changeParentFolder: protectedProcedure
    .input(z.object({ folderId: z.string(), parentFolderId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return changeFolderParentFolder({
        userId: ctx.user.id,
        ...input,
      })
    }),
})
