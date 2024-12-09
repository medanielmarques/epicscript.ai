import { env } from "@/env"
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc"
import { z } from "zod"

export const waitlistRouter = createTRPCRouter({
  join: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      try {
        const response = await fetch(env.DISCORD_WEBHOOK_URL_WAITLIST, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: `New waitlist signup: ${input.email}`,
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to send Discord message")
        }

        return { success: true }
      } catch (error) {
        console.error("Failed to send Discord message:", error)
        throw new Error("Failed to join waitlist")
      }
    }),
})
