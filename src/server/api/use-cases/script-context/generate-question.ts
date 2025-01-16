import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { scriptQuestions } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

// Mock data for local development
const MOCK_RESPONSE = `TITLE: Target Audience Analysis
QUESTION: Who is your primary target audience for this content, and what are their main pain points or interests?
SUGGESTIONS: Demographics,Pain points,Interests,Engagement habits,Content preferences`

type GenerateQuestionParams = {
  scriptId: string
  previousAnswers?: { question: string; answer: string }[]
  instructions?: string
}

export async function generateQuestion({
  scriptId,
  previousAnswers = [],
  instructions,
}: GenerateQuestionParams) {
  // Get current questions count
  const currentQuestions = await db
    .select()
    .from(scriptQuestions)
    .where(eq(scriptQuestions.scriptId, scriptId))

  const order = (currentQuestions.length + 1).toString()

  // Generate question using OpenAI
  const prompt = `You are helping a content creator write a script. Based on the following context, generate a relevant question that will help understand better what they want to create.

Instructions: ${instructions || "No specific instructions provided"}

Previous questions and answers:
${previousAnswers
  .map((qa) => `Q: ${qa.question}\nA: ${qa.answer}`)
  .join("\n\n")}

Generate:
1. A short title describing what this question is about (max 5 words)
2. The actual question (make it specific and focused)
3. 3-6 relevant suggestions that could be included in the answer (single words or short phrases)

Format your response exactly like this:
TITLE: [title]
QUESTION: [question]
SUGGESTIONS: [suggestion1],[suggestion2],[suggestion3]`

  const completion =
    process.env.NODE_ENV === "development"
      ? { choices: [{ message: { content: MOCK_RESPONSE } }] }
      : await openai.chat.completions.create({
          messages: [{ role: "user", content: prompt }],
          model: "gpt-4o-mini-2024-07-18",
          temperature: 0.7,
        })

  const response = completion.choices[0]?.message?.content || ""

  if (!response) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to generate question",
    })
  }

  // Parse response
  const titleMatch = response.match(/TITLE: (.+)/)
  const questionMatch = response.match(/QUESTION: (.+)/)
  const suggestionsMatch = response.match(/SUGGESTIONS: (.+)/)

  if (!titleMatch || !questionMatch || !suggestionsMatch) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Invalid response format from OpenAI",
    })
  }

  const title = titleMatch[1] || ""
  const question = questionMatch[1] || ""
  const suggestions = suggestionsMatch[1]?.split(",").map((s) => s.trim())

  // Save to database
  const [newQuestion] = await db
    .insert(scriptQuestions)
    .values({
      scriptId,
      order,
      title,
      question,
      suggestions: JSON.stringify(suggestions),
    })
    .returning()

  return newQuestion
}
