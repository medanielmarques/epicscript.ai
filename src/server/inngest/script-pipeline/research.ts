import { db } from "@/server/db"
import { scriptPhaseOutputs, scripts } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { userId } = event.data

    const scriptId = await step.run("create-script-in-db", async () => {
      const [script] = await db
        .insert(scripts)
        .values({ userId })
        .returning({ id: scripts.id })

      return script?.id ?? ""
    })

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

    await step.run("save-research-to-db ", async () => {
      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research",
        payloadJson: { researchFacts, researchExamples, researchPatterns },
      })
    })

    await step.sendEvent("script-pipeline/outline", {
      name: "script-pipeline/outline",
      data: { scriptId },
    })

    return { scriptId }
  },
)
