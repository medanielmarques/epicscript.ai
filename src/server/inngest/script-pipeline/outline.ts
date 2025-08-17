import { db } from "@/server/db"
import { scriptPhaseOutputs } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"
import { and, eq } from "drizzle-orm"

export const outlineFn = inngest.createFunction(
  { id: "script-pipeline/outline" },
  { event: "script-pipeline/outline" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    const { researchFacts, researchExamples, researchPatterns } =
      await step.run("outline/get-research-from-db", async () => {
        const researchData = await db.query.scriptPhaseOutputs.findFirst({
          where: and(
            eq(scriptPhaseOutputs.scriptId, scriptId),
            eq(scriptPhaseOutputs.phase, "research"),
          ),
        })

        const research = researchData?.payloadJson as {
          researchFacts: string
          researchExamples: string
          researchPatterns: string
        }

        return research
      })

    console.log("researchFacts -> ", researchFacts)
    console.log("researchExamples -> ", researchExamples)
    console.log("researchPatterns -> ", researchPatterns)

    const outline = await step.run("outline/generate", async () => {
      console.log("outline/generate")
      return "Sample outline"
    })

    return {
      scriptId,
      outline,
    }
  },
)
