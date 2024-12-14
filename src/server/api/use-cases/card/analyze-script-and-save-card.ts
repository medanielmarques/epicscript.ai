import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"
import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"

export async function analyzeScriptAndSaveCard({
  userId,
  scriptId,
  query,
}: {
  userId: string
  scriptId: string
  query: string
}) {
  // Get the analysis
  let analysis: any

  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    analysis = scriptResponseSchema.parse(MOCK_RESEARCH_CARD)
  } else {
    analysis = await getScriptAnalysisFromAI(query)
  }

  // Save to database
  await db
    .insert(researchCards)
    .values({
      userId,
      scriptId,
      content: analysis,
      analyzedParagraph: encrypt(query),
    })
    .catch((error) => {
      console.error("Error saving script analysis:", error)
      throw new Error("Failed to save script analysis")
    })

  return { success: true }
}
