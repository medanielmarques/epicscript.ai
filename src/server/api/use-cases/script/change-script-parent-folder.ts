import { db } from "@/server/db"
import { scriptFolders } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function changeScriptParentFolder({
  scriptId,
  folderId,
}: {
  scriptId: string
  folderId: string | null
}) {
  try {
    if (folderId) {
      await db
        .update(scriptFolders)
        .set({ folderId })
        .where(eq(scriptFolders.scriptId, scriptId))
    }

    return { success: true }
  } catch (error) {
    console.error(`Error moving script to folder ${folderId}:`, error)
    throw error
  }
}
