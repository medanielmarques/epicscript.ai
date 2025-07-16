import { db } from "@/server/db"
import { creditLedger, planPeriods } from "@/server/db/schema"
import { TRPCError } from "@trpc/server"
import { eq } from "drizzle-orm"

export async function subscriptionRenewal({
  paddlePriceId,
  userId,
}: {
  paddlePriceId: string
  userId: string
}) {
  const planPeriod = await db.query.planPeriods.findFirst({
    where: eq(planPeriods.paddlePriceId, paddlePriceId),
  })

  if (!planPeriod) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Plan period not found",
    })
  }

  await db.insert(creditLedger).values({
    userId,
    delta: planPeriod.credits,
    reason: "subscription_renewal",
  })
}
