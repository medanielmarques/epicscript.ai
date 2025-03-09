import { aiRouter } from "@/server/api/routers/ai"
import { chatRouter } from "@/server/api/routers/chat"
import { foldersRouter } from "@/server/api/routers/folders"
import { productionNotesRouter } from "@/server/api/routers/production-notes"
import { scriptRouter } from "@/server/api/routers/script"
import { scriptContextRouter } from "@/server/api/routers/script-context"
import { suggestionRouter } from "@/server/api/routers/suggestion"
import { waitlistRouter } from "@/server/api/routers/waitlist"
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc"

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  script: scriptRouter,
  waitlist: waitlistRouter,
  ai: aiRouter,
  suggestion: suggestionRouter,
  scriptContext: scriptContextRouter,
  folders: foldersRouter,
  chat: chatRouter,
  productionNotes: productionNotesRouter,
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
