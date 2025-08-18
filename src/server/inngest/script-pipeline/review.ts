import { db } from "@/server/db"
import { scriptPipelineLocks } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"
import { eq } from "drizzle-orm"

export const reviewFn = inngest.createFunction(
  { id: "script-pipeline/review" },
  { event: "script-pipeline/review" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    // Ao terminar a pipeline, desbloquear o script
    await db
      .update(scriptPipelineLocks)
      .set({ lock: false })
      .where(eq(scriptPipelineLocks.scriptId, scriptId))
  },
)
