import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_SCRIPT_ANALYSIS_RESPONSE } from "@/server/api/mocks/script-analysis-mock"
import { createCard } from "@/server/api/use-cases/card/create-card"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"

export async function analyzeScript(id: string, query: string) {
  let analysis: any

  if (env.NODE_ENV === "development") {
    analysis = scriptResponseSchema.parse(MOCK_SCRIPT_ANALYSIS_RESPONSE)
  } else {
    analysis = await getScriptAnalysisFromAI(query)
  }

  await createCard(id, analysis)

  return { success: true }
}
