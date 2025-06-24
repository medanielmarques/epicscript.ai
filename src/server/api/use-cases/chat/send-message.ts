import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { messagesSummary } from "@/server/api/services/chats/messages-summary"
import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type SendMessageInput = {
  chatId: string
  content: string
  context?: Record<string, any>
  onToken: (token: string) => void
}

const FALLBACK_ERROR_MESSAGE =
  "I apologize, but I'm unable to process that request at the moment. Could you try rephrasing your question or asking something else?"

const MAX_TOKENS = 250 // This will keep responses concise and readable in the chat UI

export async function sendMessage({
  chatId,
  content,
  context,
  onToken,
}: SendMessageInput) {
  try {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    })

    if (!chat) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Chat not found, id: ${chatId}`,
      })
    }

    const { summary, lastMessages } = await messagesSummary({ chat })

    // Save user message only if content is not empty
    if (content) {
      await db.insert(messages).values({
        chatId,
        role: "user",
        content: encrypt(content),
        context,
      })
    }

    if (env.NODE_ENV === "development") {
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockedMessage = `To start a TV show review effectively, follow these steps:

1. **Hook the Reader**: Begin with an engaging quote, an intriguing question, or a bold statement about the show.

2. **Introduce the Show**: Provide essential details like the title, genre, and creators. Mention any significant backstory or context that sets the stage.

3. **Brief Overview**: Summarize the plot without giving away major spoilers. Highlight the central themes or ideas.

4. **Set Expectations**: Let your audience know if you’ll be discussing specific aspects such as characters, direction, or cinematography.

Example start: "In a world where time travel is a mere fantasy, 'Time's Edge' twists reality with its intricate plot and compelling characters. Created by visionary director Jane Doe, this sci-fi thriller beckons viewers to ponder the ethical dilemmas of altering fate. But does it deliver on its promises?"

Feel free to adapt these suggestions to fit your style!`
      onToken(mockedMessage)

      await db.insert(messages).values({
        chatId,
        role: "assistant",
        content: encrypt(mockedMessage),
      })

      return
    }

    let assistantMessage = ""

    try {
      const stream = await openai.chat.completions.create({
        model: "gpt-4.1-nano-2025-04-14",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful AI assistant helping a content creator write, research, and improve their script. Your responses should be:\n" +
              "1. Always in English\n" +
              "2. Concise and focused\n" +
              "3. Professional but friendly\n" +
              "4. Actionable and specific\n" +
              "5. Limited to essential information\n\n" +
              "Focus on providing valuable research information, constructive feedback, and practical suggestions." +
              "If you can't answer the question, due to the context provided or the lack of it, reply with the fallback error message: " +
              FALLBACK_ERROR_MESSAGE,
          },
          {
            role: "user",
            content: `Message the user sent in chat: ${content}`,
          },
          {
            role: "system",
            content: `Previous conversation summary for context: ${summary}`,
          },
          {
            role: "system",
            content: `In case no summary is found, we'll use the first few messages sent in the chat for context. ${lastMessages.length > 0 ? lastMessages.map((msg) => `${msg.content}`).join("\n") : "No messages found"}`,
          },
        ],
        stream: true,
        max_tokens: MAX_TOKENS,
      })

      for await (const chunk of stream) {
        const token = chunk.choices[0]?.delta?.content || ""
        if (token) {
          assistantMessage += token
          onToken(token)
        }
      }
    } catch (error) {
      console.error("Error generating response:", error)
      assistantMessage = FALLBACK_ERROR_MESSAGE
      onToken(FALLBACK_ERROR_MESSAGE)
    }

    await db.insert(messages).values({
      chatId,
      role: "assistant",
      content: encrypt(assistantMessage),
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
