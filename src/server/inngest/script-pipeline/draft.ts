import { inngest } from "@/server/inngest/client"

export const draftFn = inngest.createFunction(
  { id: "script-pipeline/draft" },
  { event: "script-pipeline/draft" },
  async ({ event, step }) => {
    const { scriptId } = event.data
  },
)
