import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { eq } from "drizzle-orm"

export async function getScript(id: string) {
  try {
    const script = await db.query.scripts.findFirst({
      where: eq(scripts.id, id),
    })

    if (!script) {
      throw new Error("Script not found")
    }

    return {
      ...script,
      title: script.title ? decrypt(script.title) : null,
      content: script.content
        ? JSON.parse(decrypt(script.content as string))
        : null,
    }
  } catch (error) {
    console.error("Error fetching script:", error)
    throw new Error("Failed to fetch script")
  }
}
