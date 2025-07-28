import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { cancelSubscription } from "@/server/api/use-cases/subscriptions/cancel-subscription"
import { getSubscription } from "@/server/api/use-cases/subscriptions/get-subscription"
import { manageSubscription } from "@/server/api/use-cases/subscriptions/manage-subscription"
import { scheduleSubscriptionPlanChange } from "@/server/api/use-cases/subscriptions/schedule-subscription-plan-change"
import { z } from "zod"

export const subscriptionRouter = createTRPCRouter({
  get: protectedProcedure.query(async ({ ctx }) => {
    return getSubscription(ctx.user.id)
  }),

  cancel: protectedProcedure
    .input(
      z.object({
        paddleSubscriptionId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return cancelSubscription({
        userId: ctx.user.id,
        paddleSubscriptionId: input.paddleSubscriptionId,
      })
    }),

  manage: protectedProcedure.query(async ({ ctx }) => {
    return manageSubscription({ userId: ctx.user.id })
  }),

  schedulePlanChange: protectedProcedure
    .input(
      z.object({
        subscriptionId: z.string(),
        newPlanPeriodId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return scheduleSubscriptionPlanChange(input)
    }),
})
