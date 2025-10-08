import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { decrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { and, desc, eq, isNotNull, isNull, lt } from "drizzle-orm"

type GetAllScriptsParams = {
  userId?: string
  limit?: number
  cursor?: string // cursor will be the updatedAt timestamp
}

export async function getAllScripts({
  userId,
  limit = 20,
  cursor,
}: GetAllScriptsParams) {
  try {
    // Build where conditions
    const whereConditions = [
      eq(scripts.userId, userId ?? ""),
      isNull(scripts.deletedAt),
      isNotNull(scripts.updatedAt), // Only get scripts with updatedAt
    ]

    // If cursor exists, add condition to get scripts older than cursor
    if (cursor) {
      whereConditions.push(lt(scripts.updatedAt, new Date(cursor)))
    }

    const userScripts = await db.query.scripts.findMany({
      columns: {
        id: true,
        title: true,
        updatedAt: true,
      },
      where: and(...whereConditions),
      orderBy: desc(scripts.updatedAt),
      limit: limit + 1, // Fetch one extra to check if there's more
    })

    console.log("📊 getAllScripts debug:", {
      userId,
      cursor,
      limit,
      foundScripts: userScripts.length,
      hasMore: userScripts.length > limit,
    })

    if (!userScripts) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Failed to fetch scripts -> userId: "${userId}" not found`,
      })
    }

    // Check if there are more items
    const hasMore = userScripts.length > limit
    const itemsToReturn = hasMore ? userScripts.slice(0, limit) : userScripts

    const decryptedScripts =
      itemsToReturn.length > 0
        ? itemsToReturn.map((script) => ({
            ...script,
            title: script.title ? decrypt(script.title) : null,
          }))
        : []

    // Get next cursor (updatedAt of last item)
    const nextCursor =
      hasMore && itemsToReturn.length > 0
        ? itemsToReturn[itemsToReturn.length - 1]?.updatedAt?.toISOString()
        : undefined

    console.log("📊 Returning:", {
      scriptsCount: decryptedScripts.length,
      nextCursor,
      hasMore,
      lastScriptUpdatedAt: itemsToReturn[itemsToReturn.length - 1]?.updatedAt,
    })

    return {
      scripts: decryptedScripts,
      nextCursor,
      hasMore,
    }
  } catch (error) {
    console.error("Error fetching script:", error)
    throw error
  }
}
