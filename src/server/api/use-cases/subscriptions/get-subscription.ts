import { db } from "@/server/db"
import { creditLedger, subscriptions } from "@/server/db/schema"
import { eq, sql } from "drizzle-orm"

export async function getSubscription(userId: string): Promise<{
  credits: number
  status: "active" | "trial" | "inactive"
  createdAt: Date
  updatedAt: Date
  cancelAtPeriodEnd: boolean
}> {
  // retornar:
  // - quantidade de créditos
  // - status - Ativa/Trial/Não ativa
  // -

  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  })

  if (!subscription) {
    return {
      credits: 0,
      status: "inactive",
      createdAt: new Date(),
      updatedAt: new Date(),
      cancelAtPeriodEnd: false,
    }
  }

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

  const status =
    subscription.status === "active"
      ? "active"
      : subscription.status === "trialing"
        ? "trial"
        : "inactive"

  return {
    credits: creditBalance,
    status,
    createdAt: subscription.createdAt ?? new Date(),
    updatedAt: subscription.updatedAt ?? new Date(),
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd ?? false,
  }
}
