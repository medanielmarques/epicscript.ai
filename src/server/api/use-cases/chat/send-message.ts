import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type SendMessageInput = {
  chatId: string
  content: string
  context?: Record<string, any>
  onToken: (token: string) => void
}

export async function sendMessage({
  chatId,
  content,
  context,
  onToken,
}: SendMessageInput) {
  try {
    // Verify chat exists and belongs to user
    const chat = await db
      .select()
      .from(chats)
      .where(eq(chats.id, chatId))
      .then((rows) => rows[0])

    if (!chat) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Chat not found",
      })
    }

    // Get previous messages for context
    const previousMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.chatId, chatId))
      .orderBy(messages.createdAt)
      .limit(10) // Get last 10 messages for context

    // Save user message
    await db.insert(messages).values({
      chatId,
      role: "user",
      content,
      context,
    })

    let assistantMessage = ""

    // Stream response from OpenAI
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini-2024-07-18",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful AI assistant helping a content creator write and improve their script. Be concise, professional, and focus on providing actionable feedback and suggestions.",
        },
        ...previousMessages.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
        { role: "user", content },
      ],
      stream: true,
    })

    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content || ""
      if (token) {
        assistantMessage += token
        onToken(token)
      }
    }

    // Save assistant message
    await db.insert(messages).values({
      chatId,
      role: "assistant",
      content: assistantMessage,
    })

    return { success: true }
  } catch (error) {
    console.error("Error sending message:", error)
    throw error instanceof TRPCError
      ? error
      : new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send message",
        })
  }
}
