import { db } from "@/server/db"
import { folders } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function deleteFolder({ id }: { id: string }) {
  try {
    await db.delete(folders).where(eq(folders.id, id))

    return { success: true }
  } catch (error) {
    console.error("Error deleting folder:", error)
    throw error
  }
}
