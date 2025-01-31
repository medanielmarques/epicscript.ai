import { db } from "@/server/db"
import { folders } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function updateFolder({
  id,
  name,
  parentId,
}: {
  id: string
  name: string
  parentId?: string | undefined
}) {
  try {
    await db
      .update(folders)
      .set({
        name,
        parentId,
      })
      .where(eq(folders.id, id))

    return { success: true }
  } catch (error) {
    console.error("Error updating folder:", error)
    throw error
  }
}
