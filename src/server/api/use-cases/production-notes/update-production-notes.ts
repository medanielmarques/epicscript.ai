import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function updateProductionNotes({
  id,
  content,
}: {
  id: string
  content: string
}) {
  const notes = await db
    .update(productionNotes)
    .set({ content })
    .where(eq(productionNotes.id, id))

  return notes
}
