import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function getCards(scriptId: string) {
  try {
    const cards = await db.query.researchCards.findMany({
      where: eq(researchCards.scriptId, scriptId),
      columns: {
        id: true,
        content: true,
        isCollapsed: true,
        isPinned: true,
      },
    })

    if (!cards || cards.length === 0) {
      return []
    }

    return cards
  } catch (error) {
    console.error("Error getting cards:", error)
    throw error
  }
}
