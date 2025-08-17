import {
  getResearchExamplesPrompt,
  getResearchFactsPrompt,
  getResearchPatternsPrompt,
} from "@/server/api/llm/prompts/script/research/research-phase"
import { db } from "@/server/db"
import { scriptPhaseOutputs } from "@/server/db/schema"
import { callMiniModel } from "@/server/inngest/call-ai-models"
import { inngest } from "@/server/inngest/client"
import { eq } from "drizzle-orm"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    await step.run("research/facts", async () => {
      const prompt = getResearchFactsPrompt({
        topic: "test",
        format: "test",
      })

      const researchFacts = await callMiniModel(prompt)

      await db.insert(scriptPhaseOutputs).values({
        scriptId,
        phase: "research",
        payloadJson: { researchFacts },
      })

      return { ok: true, step: "research/facts" }
    })

    await step.run("research/examples", async () => {
      const prompt = getResearchExamplesPrompt({
        topic: "test",
        format: "test",
      })

      const researchExamples = await callMiniModel(prompt)

      const research = await db.query.scriptPhaseOutputs.findFirst({
        where: eq(scriptPhaseOutputs.scriptId, scriptId),
        columns: {
          payloadJson: true,
        },
      })

      const payloadJson = {
        ...(research?.payloadJson as { researchFacts: string }),
        researchExamples,
      }

      await db
        .update(scriptPhaseOutputs)
        .set({ payloadJson })
        .where(eq(scriptPhaseOutputs.scriptId, scriptId))

      return { ok: true, step: "research/examples" }
    })

    await step.run("research/patterns", async () => {
      const prompt = getResearchPatternsPrompt({
        topic: "test",
        format: "test",
      })

      const researchPatterns = await callMiniModel(prompt)

      const research = await db.query.scriptPhaseOutputs.findFirst({
        where: eq(scriptPhaseOutputs.scriptId, scriptId),
        columns: {
          payloadJson: true,
        },
      })

      const payloadJson = {
        ...(research?.payloadJson as { researchFacts: string }),
        researchPatterns,
      }

      await db
        .update(scriptPhaseOutputs)
        .set({ payloadJson })
        .where(eq(scriptPhaseOutputs.scriptId, scriptId))

      return { ok: true, step: "research/patterns" }
    })

    await step.sendEvent("transition/research->outline", {
      name: "script-pipeline/outline",
      data: { scriptId },
    })

    return { scriptId }
  },
)
