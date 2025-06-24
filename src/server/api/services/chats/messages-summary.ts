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
  userSummary: string[]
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

  await db
    .update(chats)
    .set({ messagesSinceLastSummary: chat.messagesSinceLastSummary + 1 })
    .where(eq(chats.id, chat.id))

  // If there are less than 5 messages, return nothing.
  if (lastMessages.length < 5) {
    return { summary: "No summary found", lastMessages }
  }

  // If the summary is recent enough, just return it.
  if (chat.messagesSinceLastSummary < MESSAGES_BEFORE_SUMMARY) {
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
      userSummary: ["Topic 1", "Topic 2", "Topic 3"],
    }
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-nano-2025-04-14",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You must respond with a valid JSON object. Generate two summaries for this conversation:

1. aiContext: A concise text summary for future AI context
2. userSummary: A structured summary with:
   - Maximum 3 topics
   - Each topic is just text

Previous summary for context: ${lastSummary ?? "no summary found"}.

Conversation:\n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}

Example final output:
{
  "aiContext": "This is the AI context summary",
  "userSummary": ["This is the first topic", "This is the second topic", "This is the third topic"]
}
`,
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
