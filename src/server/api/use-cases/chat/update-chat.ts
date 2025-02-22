import { db } from "@/server/db"
import { chats } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type UpdateChatInput = {
  id: string
  title: string
}

export async function updateChat({ id, title }: UpdateChatInput) {
  try {
    const chat = await db.update(chats).set({ title }).where(eq(chats.id, id))
    return chat
  } catch (error) {
    console.error("Error deleting chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Failed to update chat, chatId ${id}, error: ${error}`,
    })
  }
}
