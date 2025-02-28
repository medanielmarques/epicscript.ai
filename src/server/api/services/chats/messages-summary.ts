import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { messages } from "@/server/db/schema"
import { and, desc, eq } from "drizzle-orm"

type Message = typeof messages.$inferSelect

const MESSAGES_BEFORE_SUMMARY = 5

export async function messagesSummary({
  chatId,
}: {
  chatId: string
}): Promise<{ summary: string; lastMessages: Message[] }> {
  const lastMessages = await db
    .select()
    .from(messages)
    .where(and(eq(messages.chatId, chatId)))
    .orderBy(desc(messages.createdAt))
    .limit(MESSAGES_BEFORE_SUMMARY)

  // If there are less than 5 messages, return nothing.
  if (lastMessages.length < 5) {
    return { summary: "No summary found", lastMessages }
  }

  const lastSummaryMessage = lastMessages.find(
    (m) => m.role === "system" && m.type === "summary",
  )

  // If a summary is found between the last 5 messages, just return it.
  if (lastSummaryMessage) {
    return { summary: lastSummaryMessage.content, lastMessages: [] }
  }

  const lastSummary = await db.query.messages.findFirst({
    where: and(
      eq(messages.chatId, chatId),
      eq(messages.role, "system"),
      eq(messages.type, "summary"),
    ),
  })

  const newSummary = await generateSummary(lastMessages, lastSummary?.content)

  if (lastSummary) {
    await db
      .update(messages)
      .set({ content: newSummary })
      .where(eq(messages.id, lastSummary.id))
  } else {
    await db.insert(messages).values({
      chatId,
      role: "system",
      type: "summary",
      content: newSummary,
    })
  }

  return { summary: newSummary, lastMessages: [] }
}
async function generateSummary(
  messages: Message[],
  lastSummary: string | undefined,
) {
  if (env.NODE_ENV === "development") {
    return "Mocked summary"
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini-2024-07-18",
    messages: [
      {
        role: "system",
        content: `Create a brief and concise summary of the following conversation. Focus on the key points and decisions made. Keep it short but informative.
        
        This is the previous summary of the conversation, use it as context: ${lastSummary ?? "no summary found"}.

        Conversation:\n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}`,
      },
    ],
  })

  return completion.choices[0]?.message?.content || ""
}
