import {
  getResearchExamplesPrompt,
  getResearchFactsPrompt,
  getResearchPatternsPrompt,
} from "@/server/api/llm/prompts/script/research/research-phase"
import { db } from "@/server/db"
import { scriptPhaseOutputs } from "@/server/db/schema"
import { callMiniModel } from "@/server/inngest/call-ai-models"
import { inngest } from "@/server/inngest/client"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    const researchFactsPromise = step.run("research/facts", async () => {
      const prompt = getResearchFactsPrompt({
        topic: "test",
        format: "test",
      })

      const researchFacts = await callMiniModel(prompt)
      return researchFacts
    })

    const researchExamplesPromise = step.run("research/examples", async () => {
      const prompt = getResearchExamplesPrompt({
        topic: "test",
        format: "test",
      })

      const researchExamples = await callMiniModel(prompt)
      return researchExamples
    })

    const researchPatternsPromise = step.run("research/patterns", async () => {
      const prompt = getResearchPatternsPrompt({
        topic: "test",
        format: "test",
      })

      const researchPatterns = await callMiniModel(prompt)
      return researchPatterns
    })

    const [researchFacts, researchExamples, researchPatterns] =
      await Promise.all([
        researchFactsPromise,
        researchExamplesPromise,
        researchPatternsPromise,
      ])

    await step.run("research/save-research-to-db", async () => {
      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research",
        payloadJson: { researchFacts, researchExamples, researchPatterns },
      })
    })

    await step.sendEvent("transition/research->outline", {
      name: "script-pipeline/outline",
      data: { scriptId },
    })

    return { scriptId }
  },
)
