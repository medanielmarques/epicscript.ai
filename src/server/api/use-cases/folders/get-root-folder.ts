import { db } from "@/server/db"
import { folders } from "@/server/db/schema"
import { and, eq } from "drizzle-orm"

export async function getRootFolder({ userId }: { userId: string }) {
  try {
    let rootFolder: typeof folders.$inferSelect | undefined = undefined

    rootFolder = await db.query.folders.findFirst({
      where: and(eq(folders.userId, userId), eq(folders.isRoot, true)),
    })

    if (!rootFolder) {
      const result = await db
        .insert(folders)
        .values({
          userId,
          name: "Home",
          isRoot: true,
        })
        .returning()

      rootFolder = result[0]
    }

    return rootFolder
  } catch (error) {
    console.error("Error getting root folder:", error)
    throw error
  }
}
