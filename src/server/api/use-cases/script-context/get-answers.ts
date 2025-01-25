import { db } from "@/server/db"
import { scriptContextAnswers } from "@/server/db/schema"
import { asc, eq } from "drizzle-orm"

export async function getAnswers({ scriptId }: { scriptId: string }) {
  const answers = await db
    .select()
    .from(scriptContextAnswers)
    .where(eq(scriptContextAnswers.scriptId, scriptId))
    .orderBy(asc(scriptContextAnswers.questionNumber))

  return answers
}
