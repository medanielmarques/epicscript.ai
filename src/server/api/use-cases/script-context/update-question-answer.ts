import { db } from "@/server/db"
import { scriptQuestions } from "@/server/db/schema"
import { eq } from "drizzle-orm"

type UpdateQuestionAnswerParams = {
  questionId: string
  answer: string
}

export async function updateQuestionAnswer({
  questionId,
  answer,
}: UpdateQuestionAnswerParams) {
  const [updatedQuestion] = await db
    .update(scriptQuestions)
    .set({
      answer,
      updatedAt: new Date(),
    })
    .where(eq(scriptQuestions.id, questionId))
    .returning()

  return updatedQuestion
}
