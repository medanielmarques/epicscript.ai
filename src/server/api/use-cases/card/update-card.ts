import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export const updateCard = async (
  id: string,
  content?: Record<string, any>,
  isCollapsed?: boolean,
  isPinned?: boolean,
) => {
  return db
    .update(researchCards)
    .set({ content, isCollapsed, isPinned })
    .where(eq(researchCards.id, id))
    .returning()
}
