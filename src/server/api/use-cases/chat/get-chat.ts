import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { and, eq, isNull } from "drizzle-orm"

type GetChatInput = {
  chatId: string
}

export async function getChat({ chatId }: GetChatInput) {
  try {
    const chat = await db
      .select()
      .from(chats)
      .where(and(eq(chats.id, chatId), isNull(chats.deletedAt)))
      .then((rows) => rows[0])

    if (!chat) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Chat not found",
      })
    }

    const chatMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.chatId, chatId))
      .orderBy(messages.createdAt)

    return {
      ...chat,
      messages: chatMessages,
    }
  } catch (error) {
    if (error instanceof TRPCError) throw error

    console.error("Error getting chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to get chat",
    })
  }
}
