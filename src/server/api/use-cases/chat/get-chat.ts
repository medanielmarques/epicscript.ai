import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type GetChatInput = {
  chatId: string
}

export async function getChat({ chatId }: GetChatInput) {
  try {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
      with: {
        messages: {
          orderBy: messages.createdAt,
        },
      },
    })

    if (!chat) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Chat not found",
      })
    }

    return chat
  } catch (error) {
    if (error instanceof TRPCError) throw error

    console.error("Error getting chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to get chat",
    })
  }
}
