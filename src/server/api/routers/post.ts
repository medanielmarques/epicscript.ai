import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { table } from "@/server/db/schema"

export const postRouter = createTRPCRouter({
  openaiapi: publicProcedure.query(async ({ ctx }) => {}),
})
