import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { chats, messages } from "@/server/db/schema"
import { decrypt, encrypt } from "@/utils/encryption"
import { desc, eq } from "drizzle-orm"

type Message = typeof messages.$inferSelect

const MESSAGES_BEFORE_SUMMARY = 5

type SummaryResponse = {
  aiContext: string
  userSummary: Array<{
    topic: string
    finding: string
    timestamp: string
  }>
}

export async function messagesSummary({
  chat,
}: {
  chat: typeof chats.$inferSelect
}): Promise<{ summary: string; lastMessages: Message[] }> {
  const encryptedLastMessages = await db
    .select()
    .from(messages)
    .where(eq(messages.chatId, chat.id))
    .orderBy(desc(messages.createdAt))
    .limit(MESSAGES_BEFORE_SUMMARY)

  const lastMessages = encryptedLastMessages.map((message) => ({
    ...message,
    content: decrypt(message.content),
  }))

  // If there are less than 5 messages, return nothing.
  if (lastMessages.length < 5) {
    return { summary: "No summary found", lastMessages }
  }

  // If the summary is recent enough, just return it.
  if (chat.messagesSinceLastSummary < MESSAGES_BEFORE_SUMMARY) {
    await db
      .update(chats)
      .set({ messagesSinceLastSummary: chat.messagesSinceLastSummary + 1 })
      .where(eq(chats.id, chat.id))

    return { summary: chat.aiContextSummary ?? "", lastMessages: [] }
  }

  const newSummary = await generateSummary({
    messages: lastMessages,
    lastSummary: chat.aiContextSummary ?? "",
  })

  await db
    .update(chats)
    .set({
      aiContextSummary: encrypt(newSummary.aiContext),
      userTopicsSummary: encrypt(JSON.stringify(newSummary.userSummary)),
      messagesSinceLastSummary: 0,
    })
    .where(eq(chats.id, chat.id))

  return { summary: newSummary.aiContext, lastMessages: [] }
}

async function generateSummary({
  messages,
  lastSummary,
}: {
  messages: Message[]
  lastSummary: string
}): Promise<SummaryResponse> {
  if (env.NODE_ENV === "development") {
    return {
      aiContext: "Mocked AI context summary",
      userSummary: [
        {
          topic: "Mocked Topic",
          finding: "Mocked Finding",
          timestamp: "start",
        },
      ],
    }
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini-2024-07-18",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `Generate two summaries for this conversation:

1. aiContext: A concise text summary for future AI context
2. userSummary: A structured summary with:
   - Maximum 3 topics
   - Each topic has: topic (subject), finding (what was discovered), and timestamp (start/middle/end)

Previous summary for context: ${lastSummary ?? "no summary found"}.

Conversation:\n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}`,
      },
    ],
  })

  return (
    completion.choices[0]?.message?.content
      ? JSON.parse(completion.choices[0].message.content)
      : {
          aiContext: "No AI context generated",
          userSummary: [],
        }
  ) as SummaryResponse
}
