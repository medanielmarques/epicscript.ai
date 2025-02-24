import { db } from "@/server/db"
import { chats } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"

type CreateChatInput = {
  scriptId: string
  title: string
}

export async function createChat({ scriptId, title }: CreateChatInput) {
  try {
    const chat = await db
      .insert(chats)
      .values({
        scriptId,
        title,
      })
      .returning()

    return chat[0]
  } catch (error) {
    console.error("Error creating chat:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to create chat",
    })
  }
}
