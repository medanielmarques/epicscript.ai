import { env } from "@/env"
import { db } from "@/server/db"
import { folders } from "@/server/db/schema"

export async function createFolder({
  userId,
  name,
}: {
  userId: string
  name: string
}) {
  if (env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  try {
    await db.insert(folders).values({
      userId,
      name,
    })

    return { success: true }
  } catch (error) {
    console.error("Error creating folder:", error)
    throw error
  }
}
