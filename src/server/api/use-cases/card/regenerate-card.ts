import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { REGENERATE_CARD_SYSTEM_PROMPT } from "@/server/api/llm/prompts/regenerate-card-prompt"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { eq } from "drizzle-orm"

export const regenerateCard = async (id: string) => {
  const card = await db.query.researchCards.findFirst({
    where: eq(researchCards.id, id),
  })

  if (!card || !card.content) throw new Error("Card not found")

  if (process.env.NODE_ENV === "development") {
    // Add artificial delay in development to simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    return db
      .update(researchCards)
      .set({ content: MOCK_RESEARCH_CARD })
      .where(eq(researchCards.id, id))
      .returning()
  }

  const analyzedParagraph = decrypt(card.analyzedParagraph ?? "")

  const newAnalysis = await getScriptAnalysisFromAI(
    `This was the old query you analyzed: ${analyzedParagraph}, this is the output you generated: ${card.content}, \n\nFeedback: ${REGENERATE_CARD_SYSTEM_PROMPT}`,
  )

  return db
    .update(researchCards)
    .set({ content: newAnalysis })
    .where(eq(researchCards.id, id))
    .returning()
}
