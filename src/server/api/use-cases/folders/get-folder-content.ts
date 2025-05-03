import { db } from "@/server/db"
import { folders, scriptFolders, scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { and, eq, isNull, sql } from "drizzle-orm"

type FolderContent = {
  itemType: "folder" | "script"
  id: string
  name: string | null
  status: string | null
  updatedAt: Date | null
}

type GetFolderContentResponse = {
  items: FolderContent[]
  currentFolder:
    | {
        id: string
        name: string | null
      }
    | null
    | undefined
}

export async function getFolderContent({
  folderId,
  userId,
}: {
  folderId: string
  userId: string
}): Promise<GetFolderContentResponse> {
  try {
    const isHomeFolder = folderId === "home"

    // Primeiro, busca a pasta atual para pegar o parentId e nome, pra compor o breadcrumb
    const currentFolder = !isHomeFolder
      ? await db
          .select({ id: folders.id, name: folders.name })
          .from(folders)
          .where(and(eq(folders.userId, userId), eq(folders.id, folderId)))
          .then((rows) => rows[0])
      : null

    const scriptsInFolder = await db
      .select({
        itemType: sql<"script">`'script'`.as("item_type"),
        id: scripts.id,
        name: scripts.title,
        status: scripts.status,
        updatedAt: scripts.updatedAt,
      })
      .from(scriptFolders)
      .innerJoin(scripts, eq(scripts.id, scriptFolders.scriptId))
      .where(
        and(
          eq(scripts.userId, userId),
          isHomeFolder
            ? isNull(scriptFolders.folderId)
            : eq(scriptFolders.folderId, folderId),
          isNull(scripts.deletedAt),
        ),
      )

    // Se for home, traz as pastas, caso contrário, não traz nada
    const subfolders = isHomeFolder
      ? await db
          .select({
            itemType: sql<"folder">`'folder'`.as("item_type"),
            id: folders.id,
            name: folders.name,
            status: sql<null>`null`.as("status"),
            updatedAt: folders.updatedAt,
          })
          .from(folders)
          .where(and(eq(folders.userId, userId), isNull(folders.deletedAt)))
      : []

    const decryptedScripts =
      scriptsInFolder.length > 0
        ? scriptsInFolder.map((script) => ({
            ...script,
            name: script.name ? decrypt(script.name) : null,
          }))
        : []

    const allContent = [...subfolders, ...decryptedScripts]

    return {
      items: allContent,
      currentFolder,
    }
  } catch (error) {
    console.error("Error getting folder content:", error)
    throw error
  }
}
