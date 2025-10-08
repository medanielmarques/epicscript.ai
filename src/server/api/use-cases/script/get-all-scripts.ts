import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { and, desc, eq, isNull } from "drizzle-orm"

export async function getAllScripts(userId?: string) {
  try {
    const userScripts = await db.query.scripts.findMany({
      columns: {
        id: true,
        title: true,
        updatedAt: true,
      },
      where: and(eq(scripts.userId, userId ?? ""), isNull(scripts.deletedAt)),
      orderBy: desc(scripts.updatedAt),
    })

    if (!userScripts) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Failed to fetch scripts -> userId: "${userId}" not found`,
      })
    }

    const decryptedScripts =
      userScripts.length > 0
        ? userScripts.map((script) => ({
            ...script,
            title: script.title ? decrypt(script.title) : null,
          }))
        : []

    return decryptedScripts
  } catch (error) {
    console.error("Error fetching script:", error)
    throw error
  }
}
