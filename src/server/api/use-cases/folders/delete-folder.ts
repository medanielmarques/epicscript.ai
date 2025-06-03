import { env } from "@/env"
import { db } from "@/server/db"
import { folders, scriptFolders, scripts } from "@/server/db/schema"
import { eq, inArray } from "drizzle-orm"

export async function deleteFolder({ id }: { id: string }) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  try {
    // Primeiro, encontra todos os scripts que serão deletados
    const scriptsToDelete = await db
      .select({ scriptId: scriptFolders.scriptId })
      .from(scriptFolders)
      .where(eq(scriptFolders.folderId, id))

    // Deleta os scripts encontrados
    if (scriptsToDelete.length > 0) {
      // Primeiro deleta as referências na tabela scriptFolders
      await db.delete(scriptFolders).where(eq(scriptFolders.folderId, id))

      // Depois deleta os scripts
      const scriptIds = scriptsToDelete
        .map((s) => s.scriptId)
        .filter((id): id is string => id !== null)

      if (scriptIds.length > 0) {
        await db.delete(scripts).where(inArray(scripts.id, scriptIds))
      }
    }

    await db.delete(folders).where(eq(folders.id, id))

    return { success: true }
  } catch (error) {
    console.error("Error deleting folder:", error)
    throw error
  }
}
