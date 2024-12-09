import { cardRouter } from "@/server/api/routers/card"
import { exampleRouter } from "@/server/api/routers/example"
import { scriptRouter } from "@/server/api/routers/script"
import { waitlistRouter } from "@/server/api/routers/waitlist"
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc"

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  scriptRouter,
  cardRouter,
  waitlist: waitlistRouter,
  example: exampleRouter,
})

// export type definition of API
export type AppRouter = typeof appRouter

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter)
