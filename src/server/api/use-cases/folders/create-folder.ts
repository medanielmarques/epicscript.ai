import { db } from "@/server/db"
import { folders } from "@/server/db/schema"

export async function createFolder({
  userId,
  name,
  parentId,
}: {
  userId: string
  name: string
  parentId?: string | undefined
}) {
  try {
    await db.insert(folders).values({
      userId,
      name,
      parentId: parentId === "home" ? null : parentId,
    })

    return { success: true }
  } catch (error) {
    console.error("Error creating folder:", error)
    throw error
  }
}
