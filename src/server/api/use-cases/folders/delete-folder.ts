import { env } from "@/env"
import { db } from "@/server/db"
import { folders, scriptFolders, scripts } from "@/server/db/schema"
import { eq, inArray } from "drizzle-orm"

async function getSubFolders(folderId: string): Promise<string[]> {
  const subFolders = await db
    .select({ id: folders.id })
    .from(folders)
    .where(eq(folders.parentId, folderId))

  const subFolderIds = subFolders.map((folder) => folder.id)
  const nestedSubFolderIds = await Promise.all(
    subFolderIds.map((id) => getSubFolders(id)),
  )

  return [folderId, ...subFolderIds, ...nestedSubFolderIds.flat()]
}

export async function deleteFolder({ id }: { id: string }) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  try {
    // Get all subfolders recursively
    const folderIds = await getSubFolders(id)

    // Primeiro, encontra todos os scripts nas pastas que serão deletadas
    const scriptsToDelete = await db
      .select({ scriptId: scriptFolders.scriptId })
      .from(scriptFolders)
      .where(inArray(scriptFolders.folderId, folderIds))

    // Deleta os scripts encontrados
    if (scriptsToDelete.length > 0) {
      // Primeiro deleta as referências na tabela scriptFolders
      await db
        .delete(scriptFolders)
        .where(inArray(scriptFolders.folderId, folderIds))

      // Depois deleta os scripts
      const scriptIds = scriptsToDelete
        .map((s) => s.scriptId)
        .filter((id): id is string => id !== null)
      if (scriptIds.length > 0) {
        await db.delete(scripts).where(inArray(scripts.id, scriptIds))
      }
    }

    // Delete all folders from bottom up (to respect foreign key constraints)
    for (const folderId of folderIds.reverse()) {
      await db.delete(folders).where(eq(folders.id, folderId))
    }

    return { success: true }
  } catch (error) {
    console.error("Error deleting folder:", error)
    throw error
  }
}
