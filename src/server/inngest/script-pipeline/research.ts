import { inngest } from "@/server/inngest/client"

export const research = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    const researchFacts = await step.run("research/facts", async () => {
      return "Sample research facts"
    })

    const researchExamples = await step.run("research/examples", async () => {
      return "Sample research examples"
    })

    const researchPatterns = await step.run("research/patterns", async () => {
      return "Sample research patterns"
    })

    return {
      researchFacts,
      researchExamples,
      researchPatterns,
    }
  },
)
