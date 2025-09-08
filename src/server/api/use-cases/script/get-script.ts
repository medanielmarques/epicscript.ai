import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function getScript(id: string, userId?: string) {
  // if (process.env.NODE_ENV === "development") {
  //   await new Promise((resolve) => setTimeout(resolve, 1000))
  // }

  try {
    const script = await db.query.scripts.findFirst({
      where: eq(scripts.id, id),
    })

    if (!script) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Failed to fetch script -> scriptId: "${id}" not found`,
      })
    }

    if (!script.isPublic && script.userId !== userId) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You don't have permission to access this script",
      })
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
    throw error
  }
}
