import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export const regenerateCard = async (id: string, feedback: string) => {
  const card = await db.query.researchCards.findFirst({
    where: eq(researchCards.id, id),
  })

  if (!card || !card.content) throw new Error("Card not found")

  // Type assertion since we know the structure of our content
  const cardContent = card.content as { query: string }
  const newAnalysis = await getScriptAnalysisFromAI(
    `${cardContent.query}\n\nFeedback: ${feedback}`,
  )

  return db
    .update(researchCards)
    .set({ content: newAnalysis })
    .where(eq(researchCards.id, id))
    .returning()
}
