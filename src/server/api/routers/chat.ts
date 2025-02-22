import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { createChat } from "@/server/api/use-cases/chat/create-chat"
import { deleteChat } from "@/server/api/use-cases/chat/delete-chat"
import { getChat } from "@/server/api/use-cases/chat/get-chat"
import { listChats } from "@/server/api/use-cases/chat/list-chats"
import { sendMessage } from "@/server/api/use-cases/chat/send-message"
import { updateChat } from "@/server/api/use-cases/chat/update-chat"
import { observable } from "@trpc/server/observable"
import { z } from "zod"

export const chatRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        title: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.create")
      return createChat(input)
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.get")
      return getChat({
        chatId: input.id,
      })
    }),

  list: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.list")
      return listChats({
        scriptId: input.scriptId,
      })
    }),

  update: protectedProcedure
    .input(z.object({ id: z.string(), title: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.update")
      return updateChat(input)
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.delete")
      return deleteChat({
        chatId: input.id,
      })
    }),

  sendMessage: protectedProcedure
    .input(
      z.object({
        chatId: z.string(),
        content: z.string(),
        context: z.record(z.any()).optional(),
      }),
    )
    .subscription(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "chat.sendMessage")

      return observable<{ content: string; done: boolean }>((emit) => {
        const promise = sendMessage({
          ...input,
          onToken: (token: string) => {
            emit.next({ content: token, done: false })
          },
        })

        promise
          .then(() => {
            emit.next({ content: "", done: true })
            emit.complete()
          })
          .catch((err) => {
            emit.error(err)
          })

        return () => {
          // Cleanup if needed
        }
      })
    }),
})
