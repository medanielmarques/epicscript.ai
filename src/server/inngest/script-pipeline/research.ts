import { openai } from "@/server/api/llm/openai"
import { getResearchFactsPrompt } from "@/server/api/llm/prompts/script/research/research-phase"
import { db } from "@/server/db"
import { scriptPhaseOutputs, scripts } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"

export const researchFn = inngest.createFunction(
  { id: "script-pipeline/research" },
  { event: "script-pipeline/research" },
  async ({ event, step }) => {
    const { userId } = event.data

    const scriptId = await step.run(
      "research/create-script-in-db",
      async () => {
        const [script] = await db
          .insert(scripts)
          .values({ userId })
          .returning({ id: scripts.id })

        return script?.id ?? ""
      },
    )

    const researchFactsPromise = step.run("research/facts", async () => {
      const researchFactsPrompt = getResearchFactsPrompt({
        topic: "test",
        format: "test",
      })

      const { choices } = await openai.chat.completions.create({
        model: "gpt-4.1-nano-2025-04-14",
        messages: [{ role: "user", content: researchFactsPrompt }],
      })

      return choices[0]?.message.content ?? "No response"
    })

    const researchExamplesPromise = step.run("research/examples", async () => {
      console.log("research/examples")
      return "Sample research examples"
    })

    const researchPatternsPromise = step.run("research/patterns", async () => {
      console.log("research/patterns")
      return "Sample research patterns"
    })

    const [researchFacts, researchExamples, researchPatterns] =
      await Promise.all([
        researchFactsPromise,
        researchExamplesPromise,
        researchPatternsPromise,
      ])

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
