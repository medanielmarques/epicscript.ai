import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function getScript(id: string) {
  try {
    const script = await db.query.scripts.findFirst({
      where: eq(scripts.id, id),
      columns: {
        id: true,
        title: true,
        content: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!script) {
      throw new Error("Script not found")
    }

    return script
  } catch (error) {
    console.error("Error getting script:", error)
    throw error
  }
}
