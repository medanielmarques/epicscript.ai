import { inngest } from "@/server/inngest/client"
import { outlineFn } from "@/server/inngest/script-pipeline/outline"
import { researchFn } from "@/server/inngest/script-pipeline/research"
import { serve } from "inngest/next"

export default serve({
  client: inngest,
  functions: [researchFn, outlineFn],
})
