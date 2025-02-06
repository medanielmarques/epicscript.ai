import { db } from "@/server/db"
import { folders } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

export async function changeFolderParentFolder({
  userId,
  folderId,
  parentFolderId,
}: {
  userId: string
  folderId: string
  parentFolderId: string | null
}) {
  try {
    if (folderId) {
      await db
        .update(folders)
        .set({ parentId: parentFolderId })
        .where(and(eq(folders.userId, userId), eq(folders.id, folderId)))
    }

    return { success: true }
  } catch (error) {
    console.error(`Error moving folder to folder ${folderId}:`, error)
    throw error
  }
}
