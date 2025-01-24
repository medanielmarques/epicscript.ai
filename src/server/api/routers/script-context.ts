import { checkRateLimit } from "@/server/api/middleware/rate-limit"
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc"
import { deleteAndRegenerateQuestion } from "@/server/api/use-cases/script-context/delete-and-regenerate-question"
import { generateQuestion } from "@/server/api/use-cases/script-context/generate-question"
import { generateScriptFromAnswers } from "@/server/api/use-cases/script-context/generate-script-from-answers"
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
      return getScriptContext(input)
    }),

  getQuestions: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
      }),
    )
    .query(async ({ input }) => {
      return getQuestions(input)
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
      return updateScriptContext(input)
    }),

  generateQuestion: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        instructions: z.string().optional(),
        previousAnswers: z.array(
          z.object({
            question: z.string(),
            answer: z.string(),
          }),
        ),
      }),
    )
    .mutation(async ({ input }) => {
      return generateQuestion(input)
    }),

  updateQuestionAnswer: protectedProcedure
    .input(
      z.object({
        questionId: z.string(),
        answer: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      return updateQuestionAnswer(input)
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
      return deleteAndRegenerateQuestion(input)
    }),

  generateScriptFromAnswers: protectedProcedure
    .input(
      z.object({
        scriptId: z.string(),
        questionsAndAnswers: z.array(
          z.object({
            question: z.string(),
            answer: z.string(),
          }),
        ),
        writingStyle: z.enum([
          "Educational",
          "Storytelling",
          "Tutorial",
          "Conversational",
          "Entertaining",
          "Professional",
        ]),
        instructions: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await checkRateLimit(
        ctx.user.id,
        "scriptContext.generateScriptFromAnswers",
      )

      return generateScriptFromAnswers(input)
    }),
})
