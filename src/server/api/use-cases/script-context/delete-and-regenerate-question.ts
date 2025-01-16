import { generateQuestion } from "@/server/api/use-cases/script-context/generate-question"
import { db } from "@/server/db"
import { scriptQuestions } from "@/server/db/schema"
import { eq } from "drizzle-orm"

type DeleteAndRegenerateQuestionParams = {
  questionId: string
  scriptId: string
  instructions?: string
}

export async function deleteAndRegenerateQuestion({
  questionId,
  scriptId,
  instructions,
}: DeleteAndRegenerateQuestionParams) {
  // Get all questions for this script
  const allQuestions = await db
    .select()
    .from(scriptQuestions)
    .where(eq(scriptQuestions.scriptId, scriptId))

  // Delete the question
  await db.delete(scriptQuestions).where(eq(scriptQuestions.id, questionId))

  // Get previous answers for context
  const previousAnswers = allQuestions
    .filter((q) => q.id !== questionId && q.answer)
    .map((q) => ({
      question: q.question,
      answer: q.answer!,
    }))

  // Generate new question
  const newQuestion = await generateQuestion({
    scriptId,
    previousAnswers,
    instructions,
  })

  return newQuestion
}
