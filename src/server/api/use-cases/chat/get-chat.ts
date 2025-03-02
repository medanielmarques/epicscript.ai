import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { Chat } from "@/types/chat"
import { decrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type GetChatInput = {
  chatId: string
}

export async function getChat({ chatId }: GetChatInput) {
  try {
    const results = await db
      .select({
        chat: chats,
        message: messages,
      })
      .from(chats)
      .leftJoin(messages, eq(messages.chatId, chats.id))
      .where(eq(chats.id, chatId))
      .orderBy(messages.createdAt)

    if (!results.length) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Chat not found",
      })
    }

    // Transform the results into the expected format
    const encryptedChat = results[0]?.chat

    const chat = {
      ...encryptedChat,
      aiContextSummary: encryptedChat?.aiContextSummary
        ? decrypt(encryptedChat.aiContextSummary as string)
        : null,
      userTopicsSummary: encryptedChat?.userTopicsSummary
        ? JSON.parse(decrypt(encryptedChat.userTopicsSummary as string))
        : null,
    } as Chat

    const chatMessages = results
      .map((row) => row.message)
      .filter(
        (message): message is NonNullable<typeof message> => message !== null,
      )
      .map((message) => ({
        ...message,
        content: decrypt(message.content),
      }))

    return {
      chat,
      messages: chatMessages,
    }
  } catch (error) {
    if (error instanceof TRPCError) throw error

    console.error("Error getting chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Failed to get chat, ${error}`,
    })
  }
}
