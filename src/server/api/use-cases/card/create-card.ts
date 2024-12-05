import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"

export async function createCard(
  scriptId: string,
  content: Record<string, any>,
) {
  await db
    .insert(researchCards)
    .values({
      scriptId,
      content,
    })
    .catch((error) => {
      console.error("Error creating card:", error)
      throw new Error("Failed to create card")
    })

  return { success: true }
}
