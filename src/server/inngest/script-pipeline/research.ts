import {
  getResearchExamplesPrompt,
  getResearchFactsPrompt,
  getResearchPatternsPrompt,
} from "@/server/api/llm/prompts/script/research/research-phase"
import { db } from "@/server/db"
import { scriptPhaseOutputs, scriptPipelineLocks } from "@/server/db/schema"
import { callMiniModel } from "@/server/inngest/call-ai-models"
import { inngest } from "@/server/inngest/client"
import { eq } from "drizzle-orm"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    const researchFactsPromise = step.run("research/facts", async () => {
      const scriptLockStatus = await db.query.scriptPipelineLocks.findFirst({
        where: eq(scriptPipelineLocks.scriptId, scriptId),
        columns: {
          lock: true,
        },
      })

      const isScriptLocked = Boolean(scriptLockStatus?.lock)

      if (isScriptLocked) {
        return {
          ok: false,
          status: "skipped",
          reason: `Pipeline is already running for the script -> ${scriptId}`,
          step: "research/facts",
        }
      }

      await db
        .update(scriptPipelineLocks)
        .set({ lock: true })
        .where(eq(scriptPipelineLocks.scriptId, scriptId))

      const prompt = getResearchFactsPrompt({
        topic: "test",
        format: "test",
      })

      const researchFacts = await callMiniModel(prompt)

      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research/facts",
        payloadJson: { researchFacts },
      })

      return { ok: true, step: "research/facts" }
    })

    const researchExamplesPromise = step.run("research/examples", async () => {
      const prompt = getResearchExamplesPrompt({
        topic: "test",
        format: "test",
      })

      const researchExamples = await callMiniModel(prompt)

      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research/examples",
        payloadJson: { researchExamples },
      })

      return { ok: true, step: "research/examples" }
    })

    const researchPatternsPromise = step.run("research/patterns", async () => {
      const prompt = getResearchPatternsPrompt({
        topic: "test",
        format: "test",
      })

      const researchPatterns = await callMiniModel(prompt)

      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research/patterns",
        payloadJson: { researchPatterns },
      })

      return { ok: true, step: "research/patterns" }
    })

    await Promise.all([
      researchFactsPromise,
      researchExamplesPromise,
      researchPatternsPromise,
    ])

    await step.sendEvent("transition/research->outline", {
      name: "script-pipeline/outline",
      data: { scriptId },
    })

    return { scriptId }
  },
)
