import { env } from "@/env"
import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { messages } from "@/server/db/schema"
import { and, desc, eq } from "drizzle-orm"

type Message = typeof messages.$inferSelect

const MESSAGES_BEFORE_SUMMARY = 5

type SummaryResponse = {
  aiContext: string
  userSummary: {
    summary: Array<{
      topic: string
      finding: string
      timestamp: string
    }>
    totalTopics: number
  }
}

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
      .set({ content: newSummary.aiContext })
      .where(eq(messages.id, lastSummary.id))
  } else {
    await db.insert(messages).values({
      chatId,
      role: "system",
      type: "summary",
      content: newSummary.aiContext,
    })
  }

  return { summary: newSummary.aiContext, lastMessages: [] }
}

async function generateSummary(
  messages: Message[],
  lastSummary: string | undefined,
): Promise<SummaryResponse> {
  if (env.NODE_ENV === "development") {
    return {
      aiContext: "Mocked AI context summary",
      userSummary: {
        summary: [
          {
            topic: "Mocked Topic",
            finding: "Mocked Finding",
            timestamp: "start",
          },
        ],
        totalTopics: 1,
      },
    }
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini-2024-07-18",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `
Generate two types of summaries for this conversation. One of them is a user summary, the other one is an AI context summary.

Previous summary for context: ${lastSummary ?? "no summary found"}.

Conversation: \n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}

Conversation:\n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}

Required format for the user summary:
{
  "summary": [
    {
      "topic": "string", // main topic or subject
      "finding": "string", // what was discovered/discussed
      "timestamp": "string" // approximate time in conversation (e.g. "start", "middle", "end")
    }
  ],
  "totalTopics": number
}

Required format for the AI context summary:
{
  "aiContext": "string" // A concise text summary for future AI context
}

Guidelines:
- AI Context: A concise text summary for future AI context
- User Summary: Structured summary of main points
- Maximum 3 items in summary array
- Keep findings clear and actionable
- Topics should be specific and relevant`,
      },
    ],
  })

  return (
    completion.choices[0]?.message?.content
      ? JSON.parse(completion.choices[0].message.content)
      : {
          aiContext: "No AI context generated",
          userSummary: {
            summary: [],
            totalTopics: 0,
          },
        }
  ) as SummaryResponse
}
