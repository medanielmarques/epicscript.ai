import { db } from "@/server/db"
import { scriptContextAnswers } from "@/server/db/schema"

type UpdateQuestionAnswerParams = {
  scriptId: string
  userId: string
  questionNumber: number
  answer: string
}

export async function updateQuestionAnswer({
  scriptId,
  userId,
  questionNumber,
  answer,
}: UpdateQuestionAnswerParams) {
  try {
    if (process.env.NODE_ENV === "development") {
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }

    await db
      .insert(scriptContextAnswers)
      .values({
        scriptId,
        userId,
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
  } catch (error) {
    throw error
  }
}
