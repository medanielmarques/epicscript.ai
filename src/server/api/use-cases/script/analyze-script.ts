import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { createCard } from "@/server/api/use-cases/card/create-card"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"

export async function analyzeScript(
  id: string,
  query: string,
  paragraphId?: string,
) {
  let analysis: any

  if (env.NODE_ENV === "development") {
    analysis = scriptResponseSchema.parse(MOCK_RESEARCH_CARD)
  } else {
    analysis = await getScriptAnalysisFromAI(query)
  }

  await createCard(id, analysis, paragraphId)

  return { success: true }
}
