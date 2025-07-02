import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { listUserCredits } from "@/server/api/use-cases/credits/list-user-credits"

export const creditsRouter = createTRPCRouter({
  listUserCredits: protectedProcedure.query(async ({ ctx }) => {
    await checkRateLimit(ctx.user.id, "credits.listUserCredits")
    return listUserCredits({ userId: ctx.user.id })
  }),
})
