import { db } from "@/server/db"
import { creditLedger } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq, sql } from "drizzle-orm"

type ListUserCreditsParams = {
  userId: string
}

export async function listUserCredits({ userId }: ListUserCreditsParams) {
  try {
    // Get current balance by summing all deltas
    const [balanceResult] = await db
      .select({
        totalCredits:
          sql<number>`COALESCE(SUM(${creditLedger.delta}), 0)::integer`.as(
            "totalCredits",
          ),
      })
      .from(creditLedger)
      .where(eq(creditLedger.userId, userId))

    const creditBalance = balanceResult?.totalCredits ?? 0

    return {
      creditBalance,
    }
  } catch (error) {
    console.error("Error fetching user credits:", error)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to fetch user credits",
    })
  }
}
