import { env } from "@/env"
import { getResearchFromOpenAI } from "@/server/api/llm/openai-client"
import { MOCK_RESEARCH_RESPONSE } from "@/server/api/mocks/research-mock"
import { responseSchema } from "@/server/api/use-cases/research/types"

export async function getResearch(query: string) {
  if (env.NODE_ENV === "development") {
    return responseSchema.parse(MOCK_RESEARCH_RESPONSE)
  }

  return getResearchFromOpenAI(query)
}
