import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { deleteAndRegenerateQuestion } from "@/server/api/use-cases/script-context/delete-and-regenerate-question"
import { generateQuestion } from "@/server/api/use-cases/script-context/generate-question"
import { generateSummary } from "@/server/api/use-cases/script-context/generate-summary"
import { getQuestions } from "@/server/api/use-cases/script-context/get-questions"
import { getScriptContext } from "@/server/api/use-cases/script-context/get-script-context"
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
    .query(async ({ input }) => {
      return getScriptContext(input.scriptId)
    }),

  getQuestions: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
      }),
    )
    .query(async ({ input }) => {
      return getQuestions(input.scriptId)
    }),

  update: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        instructions: z.string().optional(),
        category: z.string().optional(),
        writingStyle: z
          .enum([
            "Educational",
            "Storytelling",
            "Tutorial",
            "Conversational",
            "Entertaining",
            "Professional",
          ] as const)
          .optional(),
      }),
    )
    .mutation(async ({ input }) => {
      return updateScriptContext({
        scriptId: input.scriptId,
        instructions: input.instructions,
        category: input.category,
        writingStyle: input.writingStyle,
      })
    }),

  generateQuestion: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        instructions: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      return generateQuestion({
        scriptId: input.scriptId,
        instructions: input.instructions,
      })
    }),

  updateQuestionAnswer: protectedProcedure
    .input(
      z.object({
        questionId: z.string(),
        answer: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      return updateQuestionAnswer({
        questionId: input.questionId,
        answer: input.answer,
      })
    }),

  deleteAndRegenerateQuestion: protectedProcedure
    .input(
      z.object({
        questionId: z.string(),
        scriptId: z.string(),
        instructions: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      return deleteAndRegenerateQuestion({
        questionId: input.questionId,
        scriptId: input.scriptId,
        instructions: input.instructions,
      })
    }),

  generateSummary: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      return generateSummary({
        scriptId: input.scriptId,
      })
    }),
})
