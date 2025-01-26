import { db } from "@/server/db"
import { scriptContextAnswers } from "@/server/db/schema"

type UpdateQuestionAnswerParams = {
  scriptId: string
  questionNumber: number
  answer: string
}

export async function updateQuestionAnswer({
  scriptId,
  questionNumber,
  answer,
}: UpdateQuestionAnswerParams) {
  const [updatedQuestion] = await db
    .insert(scriptContextAnswers)
    .values({
      scriptId,
      questionNumber,
      answer,
    })
    .onConflictDoUpdate({
      target: [
        scriptContextAnswers.scriptId,
        scriptContextAnswers.questionNumber,
      ],
      set: { answer },
    })
    .returning()

  return updatedQuestion
}
