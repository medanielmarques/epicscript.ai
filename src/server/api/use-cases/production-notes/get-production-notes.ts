import { db } from "@/server/db"
import { productionNotes } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function getProductionNotes({ scriptId }: { scriptId: string }) {
  const notes = await db
    .select()
    .from(productionNotes)
    .where(eq(productionNotes.scriptId, scriptId))

  return notes
}
