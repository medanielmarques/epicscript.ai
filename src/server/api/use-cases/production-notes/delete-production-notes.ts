import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function deleteProductionNotes({ id }: { id: string }) {
  const notes = await db
    .delete(productionNotes)
    .where(eq(productionNotes.id, id))

  return notes
}
