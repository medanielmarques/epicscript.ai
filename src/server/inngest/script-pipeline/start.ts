import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"

export const startFn = inngest.createFunction(
  { id: "script-pipeline/start" },
  { event: "script-pipeline/start" },
  async ({ event, step }) => {
    const { userId } = event.data

    const scriptId = await step.run("start/create-script-in-db", async () => {
      const [script] = await db
        .insert(scripts)
        .values({ userId })
        .returning({ id: scripts.id })

      return script?.id ?? ""
    })

    await step.sendEvent("transition/start->research", {
      name: "script-pipeline/research",
      data: { scriptId },
    })

    return { scriptId }
  },
)
