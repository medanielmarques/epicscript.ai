import { db } from "@/server/db"
import { scriptQuestions } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function getQuestions({ scriptId }: { scriptId: string }) {
  const questions = await db
    .select()
    .from(scriptQuestions)
    .where(eq(scriptQuestions.scriptId, scriptId))
    .orderBy(scriptQuestions.order)

  return questions
}
