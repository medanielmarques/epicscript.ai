import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { REGENERATE_CARD_SYSTEM_PROMPT } from "@/server/api/llm/prompts/regenerate-card-prompt"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export const regenerateCard = async (id: string) => {
  try {
    const card = await db.query.researchCards.findFirst({
      where: eq(researchCards.id, id),
    })

    if (!card) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Card not found -> cardId: "${id}"`,
      })
    }

    if (process.env.NODE_ENV === "development") {
      // Add artificial delay in development to simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const result = await db
        .update(researchCards)
        .set({ content: MOCK_RESEARCH_CARD })
        .where(eq(researchCards.id, id))
        .returning()

      return { success: true, data: result }
    }

    const analyzedParagraph = decrypt(card.analyzedParagraph ?? "")

    const newAnalysis = await getScriptAnalysisFromAI(
      `This was the old query you analyzed: ${analyzedParagraph}, this is the output you generated: ${card.content}, \n\nFeedback: ${REGENERATE_CARD_SYSTEM_PROMPT}`,
    )

    const result = await db
      .update(researchCards)
      .set({ content: newAnalysis })
      .where(eq(researchCards.id, id))
      .returning()

    return { success: true, data: result }
  } catch (error) {
    console.error("Error regenerating card:", error)
    throw error
  }
}
