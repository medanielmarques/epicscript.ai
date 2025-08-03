import { db } from "@/server/db"
import { creditLedger, planPeriods } from "@/server/db/schema"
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
    throw new Error("Plan period not found")
  }

  const credits = planPeriod.credits ?? planPeriod.shortsCredits ?? 0

  await db.insert(creditLedger).values({
    userId,
    delta: credits,
    reason: "subscription_renewal",
  })
}
