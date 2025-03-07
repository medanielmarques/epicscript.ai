import { env } from "@/env"
import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

type UpdateScriptInput = {
  id: string
  title?: string
  content?: Record<string, any>
  isSidebarCollapsed?: boolean
  status?: string
  isPublic?: boolean
}

export async function updateScript({
  id,
  title,
  content,
  isSidebarCollapsed,
  status,
  isPublic,
}: UpdateScriptInput) {
  try {
    if (env.NODE_ENV === "development") {
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }

    const updateData: Record<string, any> = {}

    if (title) {
      updateData.title = encrypt(title)
    }

    if (content) {
      updateData.content = encrypt(JSON.stringify(content))
    }

    if (isSidebarCollapsed !== undefined) {
      updateData.isSidebarCollapsed = isSidebarCollapsed
    }

    if (status) {
      updateData.status = status
    }

    if (isPublic !== undefined) {
      updateData.isPublic = isPublic
    }

    const updatedScript = await db
      .update(scripts)
      .set(updateData)
      .where(eq(scripts.id, id))

    return updatedScript
  } catch (error) {
    console.error("Error updating script:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to update script",
    })
  }
}
