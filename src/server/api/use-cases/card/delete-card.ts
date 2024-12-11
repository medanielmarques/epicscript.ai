import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export const deleteCard = async (id: string) => {
  return await db
    .delete(researchCards)
    .where(eq(researchCards.id, id))
    .returning()
}
