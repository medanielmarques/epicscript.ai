import { db } from "@/server/db"
import { rateLimits } from "@/server/db/schema"
import { lt } from "drizzle-orm"

export async function cleanupRateLimits() {
  try {
    // Keep only the last hour of data
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    await db.delete(rateLimits).where(lt(rateLimits.timestamp, oneHourAgo))
  } catch (error) {
    console.error("Error cleaning up rate limits:", error)
    throw error
  }
}
