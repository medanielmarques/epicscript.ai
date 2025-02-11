import { db } from "@/server/db"
import { scriptContext } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function getScriptContext({ scriptId }: { scriptId: string }) {
  try {
    const context = await db.query.scriptContext.findFirst({
      where: eq(scriptContext.scriptId, scriptId),
    })

    return context ?? null
  } catch (error) {
    console.error("Error getting script context:", error)
    throw error
  }
}
