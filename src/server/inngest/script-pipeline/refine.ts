import { inngest } from "@/server/inngest/client"

export const refineFn = inngest.createFunction(
  { id: "script-pipeline/refine" },
  { event: "script-pipeline/refine" },
  async ({ event, step }) => {
    const { scriptId } = event.data
  },
)
