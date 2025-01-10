import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export const deleteCard = async (id: string) => {
  try {
    return await db
      .delete(researchCards)
      .where(eq(researchCards.id, id))
      .returning()
  } catch (error) {
    console.error("Error deleting card:", error)
    throw error
  }
}
