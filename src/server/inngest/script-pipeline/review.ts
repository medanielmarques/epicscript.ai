import { inngest } from "@/server/inngest/client"

export const reviewFn = inngest.createFunction(
  { id: "script-pipeline/review" },
  { event: "script-pipeline/review" },
  async ({ event, step }) => {
    const { scriptId } = event.data
  },
)
