import { inngest } from "@/server/inngest/client"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    console.log("scriptId", scriptId)

    const researchFacts = await step.run("research/facts", async () => {
      console.log("research/facts")
      return "Sample research facts"
    })

    const researchExamples = await step.run("research/examples", async () => {
      console.log("research/examples")
      return "Sample research examples"
    })

    const researchPatterns = await step.run("research/patterns", async () => {
      console.log("research/patterns")
      return "Sample research patterns"
    })

    await step.sendEvent("script-pipeline/outline", {
      name: "script-pipeline/outline",
      data: {
        scriptId,
        researchFacts,
        researchExamples,
        researchPatterns,
      },
    })

    // await inngest.send({
    //   name: "script-pipeline/outline",
    //   data: {
    //     scriptId,
    //     researchFacts,
    //     researchExamples,
    //     researchPatterns,
    //   },
    // })

    return {
      researchFacts,
      researchExamples,
      researchPatterns,
    }
  },
)
