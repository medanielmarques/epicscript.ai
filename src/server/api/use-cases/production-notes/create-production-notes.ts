import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"

export async function createProductionNotes({
  scriptId,
  content,
}: {
  scriptId: string
  content: string
}) {
  const notes = await db.insert(productionNotes).values({
    scriptId,
    content,
  })

  return notes
}
