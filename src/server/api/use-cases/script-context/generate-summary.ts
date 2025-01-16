import { openai } from "@/server/api/llm/openai"
import { db } from "@/server/db"
import { scriptContext, scriptQuestions } from "@/server/db/schema"
import type { WritingStyle } from "@/types/script"
import { eq } from "drizzle-orm"

// Mock data for local development
const MOCK_RESPONSE = `Based on the provided context and questions, here's a comprehensive summary for your script:

The content appears to be focused on [topic/theme], targeting [specific audience]. Key points to be addressed include:

1. Main message: [Clear description of the core message]
2. Structure: [Brief outline of how the content will flow]
3. Tone and style: [Description of the intended voice and approach]
4. Key elements: [List of must-include components]

The writing style will be [style description], ensuring the content resonates with the target audience while maintaining engagement and clarity. Special attention will be paid to [specific requirements/preferences mentioned].

This summary provides a solid foundation for developing a script that effectively communicates your message while meeting your content objectives.`

type GenerateSummaryParams = {
  scriptId: string
}

export async function generateSummary({ scriptId }: GenerateSummaryParams) {
  // Get all questions and answers
  const questions = await db
    .select()
    .from(scriptQuestions)
    .where(eq(scriptQuestions.scriptId, scriptId))

  // Get script context
  const [context] = await db
    .select()
    .from(scriptContext)
    .where(eq(scriptContext.scriptId, scriptId))

  if (!context) {
    throw new Error("Script context not found")
  }

  const writingStyle = context.writingStyle as WritingStyle

  // Generate summary using OpenAI
  const prompt = `You are helping a content creator write a script. Based on the following context, generate a comprehensive summary that will be used as a foundation for the script.

Writing Style: ${writingStyle || "Not specified"}
Initial Instructions: ${context.instructions || "Not provided"}

Questions and Answers:
${questions
  .map(
    (q) =>
      `Title: ${q.title}\nQ: ${q.question}\nA: ${q.answer || "Not answered"}`,
  )
  .join("\n\n")}

Generate a concise but detailed summary that captures:
1. The main points and themes
2. The intended tone and style
3. Key elements that should be included in the script
4. Any specific requirements or preferences mentioned

Keep the summary focused and actionable for script writing.`

  const completion =
    process.env.NODE_ENV === "development"
      ? { choices: [{ message: { content: MOCK_RESPONSE } }] }
      : await openai.chat.completions.create({
          messages: [{ role: "user", content: prompt }],
          model: "gpt-4o-mini-2024-07-18",
          temperature: 0.7,
        })

  const summary = completion.choices[0]?.message?.content || ""

  if (!summary) {
    throw new Error("Failed to generate summary")
  }

  // Update script context with summary
  const [updatedContext] = await db
    .update(scriptContext)
    .set({
      summary,
      updatedAt: new Date(),
    })
    .where(eq(scriptContext.scriptId, scriptId))
    .returning()

  return updatedContext
}
