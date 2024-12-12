import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"

export async function createCard(
  scriptId: string,
  content: Record<string, any>,
  analyzedParagraph: string,
) {
  await db
    .insert(researchCards)
    .values({
      scriptId,
      content,
      analyzedParagraph: encrypt(analyzedParagraph),
    })
    .catch((error) => {
      console.error("Error creating card:", error)
      throw new Error("Failed to create card")
    })

  return { success: true }
}
