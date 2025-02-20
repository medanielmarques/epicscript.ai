import { db } from "@/server/db"
import { chats } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type DeleteChatInput = {
  chatId: string
}

export async function deleteChat({ chatId }: DeleteChatInput) {
  try {
    const chat = await db
      .update(chats)
      .set({
        deletedAt: new Date(),
      })
      .where(eq(chats.id, chatId))

    return chat
  } catch (error) {
    console.error("Error deleting chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to delete chat",
    })
  }
}
