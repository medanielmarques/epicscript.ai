import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_SCRIPT_ANALYSIS_RESPONSE } from "@/server/api/mocks/script-analysis-mock"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"

export async function getScriptAnalysis(query: string) {
  if (env.NODE_ENV === "development") {
    return scriptResponseSchema.parse(MOCK_SCRIPT_ANALYSIS_RESPONSE)
  }

  return getScriptAnalysisFromAI(query)
}
