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
  parentId?: string | null
}

type GetFolderContentResponse = {
  items: FolderContent[]
  currentFolder:
    | {
        id: string
        name: string | null
        parentId: string | null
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
          .select({
            id: folders.id,
            name: folders.name,
            parentId: folders.parentId,
          })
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
          isHomeFolder
            ? isNull(scriptFolders.folderId)
            : eq(scriptFolders.folderId, folderId),
          isNull(scripts.deletedAt),
        ),
      )

    const subfolders = await db
      .select({
        itemType: sql<"folder">`'folder'`.as("item_type"),
        id: folders.id,
        name: folders.name,
        status: sql<null>`null`.as("status"),
        updatedAt: folders.updatedAt,
        parentId: folders.parentId,
      })
      .from(folders)
      .where(
        and(
          eq(folders.userId, userId),
          isHomeFolder
            ? isNull(folders.parentId)
            : eq(folders.parentId, folderId),
          isNull(folders.deletedAt),
        ),
      )

    const decryptedScripts = scriptsInFolder.map((script) => ({
      ...script,
      name: script.name ? decrypt(script.name) : null,
    }))

    const allContent = [...decryptedScripts, ...subfolders].sort((a, b) => {
      if (!a.updatedAt || !b.updatedAt) return 0
      return b.updatedAt.getTime() - a.updatedAt.getTime()
    })

    return {
      items: allContent,
      currentFolder,
    }
  } catch (error) {
    console.error("Error getting folder content:", error)
    throw error
  }
}
