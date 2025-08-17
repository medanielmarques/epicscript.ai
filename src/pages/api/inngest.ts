import { inngest } from "@/server/inngest/client"
import { draftFn } from "@/server/inngest/script-pipeline/draft"
import { hooksFn } from "@/server/inngest/script-pipeline/hooks"
import { outlineFn } from "@/server/inngest/script-pipeline/outline"
import { refineFn } from "@/server/inngest/script-pipeline/refine"
import { researchFn } from "@/server/inngest/script-pipeline/research"
import { reviewFn } from "@/server/inngest/script-pipeline/review"
import { startFn } from "@/server/inngest/script-pipeline/start"
import { serve } from "inngest/next"

export default serve({
  client: inngest,
  functions: [
    startFn,
    researchFn,
    outlineFn,
    hooksFn,
    draftFn,
    refineFn,
    reviewFn,
  ],
})
