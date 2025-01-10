import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"

export async function createCard({
  userId,
  scriptId,
  content,
  analyzedParagraph,
}: {
  userId: string
  scriptId: string
  content: Record<string, any>
  analyzedParagraph: string
}) {
  try {
    await db.insert(researchCards).values({
      userId,
      scriptId,
      content,
      analyzedParagraph: encrypt(analyzedParagraph),
    })

    return { success: true }
  } catch (error) {
    console.error("Error creating card:", error)
    throw error
  }
}
