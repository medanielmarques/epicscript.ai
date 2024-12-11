import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export const updateCard = async (
  id: string,
  content?: Map<string, any>,
  isCollapsed?: boolean,
) => {
  return db
    .update(researchCards)
    .set({ content, isCollapsed })
    .where(eq(researchCards.id, id))
    .returning()
}
