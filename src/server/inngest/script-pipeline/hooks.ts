import { inngest } from "@/server/inngest/client"

export const hooksFn = inngest.createFunction(
  { id: "script-pipeline/hooks" },
  { event: "script-pipeline/hooks" },
  async ({ event, step }) => {
    const { scriptId } = event.data
  },
)
