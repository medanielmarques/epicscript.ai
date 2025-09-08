import { db } from "@/server/db"
import { scriptPhaseOutputs } from "@/server/db/schema"
import { inngest } from "@/server/inngest/client"
import { and, eq, or } from "drizzle-orm"

export const outlineFn = inngest.createFunction(
  { id: "script-pipeline/outline" },
  { event: "script-pipeline/outline" },
  async ({ event, step }) => {
    const { scriptId } = event.data

    const research = await step.run(
      "outline/get-research-from-db",
      async () => {
        const researchData = await db.query.scriptPhaseOutputs.findMany({
          where: and(
            eq(scriptPhaseOutputs.scriptId, scriptId),
            or(
              eq(scriptPhaseOutputs.phase, "research/facts"),
              eq(scriptPhaseOutputs.phase, "research/examples"),
              eq(scriptPhaseOutputs.phase, "research/patterns"),
            ),
          ),
        })

        console.log("researchData -> ", researchData)

        const research = researchData.map((r) => r.payloadJson)

        return research
      },
    )

    // console.log("research -> ", research)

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
