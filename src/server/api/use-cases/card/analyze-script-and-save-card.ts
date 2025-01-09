import { env } from "@/env"
import { getScriptAnalysisFromAI } from "@/server/api/llm/openai-client"
import { MOCK_RESEARCH_CARD } from "@/server/api/mocks/research-card-mock"
import { scriptResponseSchema } from "@/server/api/use-cases/script/types"
import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import crypto from "crypto"
import { and, eq } from "drizzle-orm"

export async function analyzeScriptAndSaveCard({
  userId,
  scriptId,
  query,
}: {
  userId: string
  scriptId: string
  query: string
}) {
  // Create a consistent hash for comparison
  const paragraphHash = crypto
    .createHash("sha256")
    .update(query.trim())
    .digest("hex")

  const encryptedQuery = encrypt(query)

  const existingCard = await db.query.researchCards.findFirst({
    where: and(
      eq(researchCards.scriptId, scriptId),
      eq(researchCards.paragraphHash, paragraphHash),
    ),
  })

  if (existingCard) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "This paragraph has already been analyzed",
    })
  }

  let analysis: any

  if (env.NODE_ENV === "development" || Boolean(env.IS_E2E_TEST)) {
    if (env.NODE_ENV === "development") {
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    analysis = scriptResponseSchema.parse(MOCK_RESEARCH_CARD)
  } else {
    analysis = await getScriptAnalysisFromAI(query)
  }

  await db
    .insert(researchCards)
    .values({
      userId,
      scriptId,
      content: analysis,
      analyzedParagraph: encryptedQuery,
      paragraphHash,
    })
    .catch((error) => {
      console.error("Error saving script analysis:", error)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to save script analysis",
      })
    })

  return { success: true }
}
