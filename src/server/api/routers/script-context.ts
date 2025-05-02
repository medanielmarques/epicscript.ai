import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { generateScriptFromAnswers } from "@/server/api/use-cases/script-context/generate-script-from-answers"
import { getAnswers } from "@/server/api/use-cases/script-context/get-answers"
import { getScriptContext } from "@/server/api/use-cases/script-context/get-script-context"
import { suggestScriptCategory } from "@/server/api/use-cases/script-context/suggest-script-category"
import { updateQuestionAnswer } from "@/server/api/use-cases/script-context/update-question-answer"
import { updateScriptContext } from "@/server/api/use-cases/script-context/update-script-context"
import { z } from "zod"

export const scriptContextRouter = createTRPCRouter({
  get: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
      }),
    )
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "scriptContext.get")
      return getScriptContext(input)
    }),

  update: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        instructions: z.string().optional(),
        category: z
          .enum([
            "General Content",
            "Educational",
            "Tutorial",
            "Review",
            "News/Commentary",
            "Interview",
            "Documentary",
            "Vlog",
            "Product Demo",
          ])
          .optional(),
        showQuestions: z.boolean().optional(),
        writingStyle: z
          .enum([
            "Casual",
            "Professional",
            "Engaging",
            "Humorous",
            "Authoritative",
            "Empathetic",
            "Default",
          ])
          .optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "scriptContext.update")
      return updateScriptContext({ ...input, userId: ctx.user.id })
    }),

  getAnswers: protectedProcedure
    .input(z.object({ scriptId: z.string() }))
    .query(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "scriptContext.getAnswers")
      return getAnswers(input)
    }),

  updateQuestionAnswer: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        questionNumber: z.number(),
        answer: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "scriptContext.updateQuestionAnswer")
      return updateQuestionAnswer({ ...input, userId: ctx.user.id })
    }),

  generateScriptFromAnswers: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        questionsAndAnswers: z
          .array(
            z.object({
              question: z.string(),
              answer: z.string(),
            }),
          )
          .optional(),
        instructions: z.string(),
        writingStyle: z.enum([
          "Casual",
          "Professional",
          "Engaging",
          "Humorous",
          "Authoritative",
          "Empathetic",
          "Default",
        ]),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(
        ctx.user.id,
        "scriptContext.generateScriptFromAnswers",
      )

      return generateScriptFromAnswers(input)
    }),

  suggestScriptCategory: protectedProcedure
    .input(z.object({ scriptId: z.string(), instructions: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(ctx.user.id, "scriptContext.suggestScriptCategory")
      return suggestScriptCategory(input)
    }),
})
