import { inngest } from "@/server/inngest/client"

export const outlineFn = inngest.createFunction(
  { id: "script-pipeline/outline" },
  { event: "script-pipeline/outline" },
  async ({ event, step }) => {
    const { scriptId, researchFacts, researchExamples, researchPatterns } =
      event.data

    console.log("event.data -> ", event.data)

    const outline = await step.run("outline/generate", async () => {
      console.log("outline/generate")
      return "Sample outline"
    })

    return {
      outline,
    }
  },
)
