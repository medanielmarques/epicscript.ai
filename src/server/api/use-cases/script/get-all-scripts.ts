import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { desc, eq } from "drizzle-orm"

export async function getAllScripts(userId: string) {
  try {
    const userScripts = await db.query.scripts.findMany({
      where: eq(scripts.userId, userId),
      orderBy: [desc(scripts.updatedAt)],
    })

    return userScripts.map((script) => ({
      ...script,
      title: script.title ? decrypt(script.title) : null,
      content: script.content ? decrypt(script.content as string) : null,
    }))
  } catch (error) {
    console.error("Error fetching scripts:", error)
    throw new Error("Failed to fetch scripts")
  }
}
