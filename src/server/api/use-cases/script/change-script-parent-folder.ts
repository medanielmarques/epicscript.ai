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
  if (folderId === "home") {
    folderId = null
  }

  try {
    if (folderId) {
      await db
        .update(scriptFolders)
        .set({ folderId })
        .where(eq(scriptFolders.scriptId, scriptId))
    } else {
      await db
        .update(scriptFolders)
        .set({ folderId: null })
        .where(eq(scriptFolders.scriptId, scriptId))
    }

    return { success: true }
  } catch (error) {
    console.error(`Error changing script parent folder ${scriptId}:`, error)
    throw error
  }
}
