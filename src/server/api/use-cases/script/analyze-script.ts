import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { createCard } from "@/server/api/use-cases/card/create-card"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"

export async function analyzeScript({
  userId,
  id,
  query,
}: {
  userId: string
  id: string
  query: string
}) {
  let analysis: any

  if (env.NODE_ENV === "development") {
    // Add artificial delay in development to simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    analysis = scriptResponseSchema.parse(MOCK_RESEARCH_CARD)
  } else {
    analysis = await getScriptAnalysisFromAI(query)
  }

  await createCard({
    userId,
    scriptId: id,
    content: analysis,
    analyzedParagraph: query,
  })

  return { success: true }
}
