import { db } from "@/server/db"
import { chats } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type ListChatsInput = {
  scriptId: string
}

export async function listChats({ scriptId }: ListChatsInput) {
  try {
    const chatList = await db
      .select()
      .from(chats)
      .where(eq(chats.scriptId, scriptId))
      .orderBy(chats.createdAt)

    return chatList
  } catch (error) {
    console.error("Error listing chats:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to list chats",
    })
  }
}
