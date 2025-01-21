import { QuestionCard } from "@/components/script/question-card"
import { WritingStyleSelect } from "@/components/script/writing-style-select"
import { Button } from "@/components/ui/button"
import type { ScriptQuestion, WritingStyle } from "@/types/script"
import { api } from "@/utils/api"
import { Loader2 } from "lucide-react"
import * as React from "react"

type ScriptQuestionsProps = {
  scriptId: string
  instructions: string
  onComplete: () => void
  className?: string
}

export function ScriptQuestions({
  scriptId,
  instructions,
  onComplete,
  className,
}: ScriptQuestionsProps) {
  const [writingStyle, setWritingStyle] = React.useState<WritingStyle>()
  const [isGeneratingSummary, setIsGeneratingSummary] = React.useState(false)
  const [expandedQuestionId, setExpandedQuestionId] = React.useState<
    string | null
  >(null)
  const [localAnswers, setLocalAnswers] = React.useState<
    Record<string, string>
  >({})

  const utils = api.useUtils()

  const { data: rawQuestions = [], isLoading } =
    api.scriptContext.getQuestions.useQuery(
      { scriptId },
      {
        enabled: Boolean(scriptId),
      },
    )

  const questions = React.useMemo(() => {
    return rawQuestions.map((q) => ({
      ...q,
      answer: localAnswers[q.id] ?? q.answer,
      suggestions: q.suggestions as string[] | null,
    }))
  }, [rawQuestions, localAnswers])

  const hasLessThanFourQuestions = questions.length < 4

  const { mutate: updateContext } = api.scriptContext.update.useMutation()

  const { mutate: generateQuestion, isPending: isGeneratingQuestion } =
    api.scriptContext.generateQuestion.useMutation({
      onSuccess: () => {
        utils.scriptContext.getQuestions.invalidate({ scriptId })
      },
    })

  const { mutate: updateAnswer } =
    api.scriptContext.updateQuestionAnswer.useMutation({
      onSuccess: () => {
        utils.scriptContext.getQuestions.invalidate({ scriptId })
      },
    })

  const { mutate: deleteAndRegenerate } =
    api.scriptContext.deleteAndRegenerateQuestion.useMutation({
      onSuccess: () => {
        utils.scriptContext.getQuestions.invalidate({ scriptId })
      },
    })

  const { mutate: generateScriptFromAnswers } =
    api.scriptContext.generateScriptFromAnswers.useMutation({
      onSuccess: () => {
        onComplete()
      },
    })

  React.useEffect(() => {
    if (writingStyle) {
      updateContext({
        scriptId,
        writingStyle,
      })
    }
  }, [writingStyle, scriptId, updateContext])

  React.useEffect(() => {
    if (scriptId && questions.length === 0 && !isLoading) {
      generateQuestion({
        scriptId,
        instructions,
      })
    }
  }, [scriptId, questions.length, isLoading, generateQuestion, instructions])

  const handleAnswerChange = React.useCallback(
    (questionId: string, answer: string) => {
      setLocalAnswers((prev) => ({ ...prev, [questionId]: answer }))
    },
    [],
  )

  const handleAnswerBlur = React.useCallback(
    (questionId: string) => {
      const answer = localAnswers[questionId]
      if (answer !== undefined) {
        updateAnswer({
          questionId,
          answer,
        })
      }
    },
    [localAnswers, updateAnswer],
  )

  const handleDelete = React.useCallback(
    (questionId: string) => {
      deleteAndRegenerate({
        questionId,
        scriptId,
        instructions,
      })
    },
    [deleteAndRegenerate, scriptId, instructions],
  )

  const handleNext = React.useCallback(
    (currentIndex: number) => {
      const isLastQuestion = currentIndex === questions.length - 1

      if (isLastQuestion && !hasLessThanFourQuestions) {
        setIsGeneratingSummary(true)
        generateScriptFromAnswers({
          scriptId,
          instructions,
          writingStyle: writingStyle ?? "Professional",
          questionsAndAnswers: questions.map((q) => ({
            question: q.question,
            answer: q.answer ?? "",
          })),
        })
        return
      }

      if (hasLessThanFourQuestions) {
        generateQuestion({ scriptId, instructions })
      }
    },
    [
      questions,
      generateQuestion,
      scriptId,
      instructions,
      generateScriptFromAnswers,
      hasLessThanFourQuestions,
    ],
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="mb-4">
        <WritingStyleSelect
          value={writingStyle}
          onValueChange={setWritingStyle}
          className="w-2/3"
        />
      </div>

      <div className="space-y-2">
        {questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            question={question}
            onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
            onAnswerBlur={() => handleAnswerBlur(question.id)}
            onDelete={() => handleDelete(question.id)}
            onNext={() => handleNext(index)}
            isFirst={index === 0}
            isLast={!hasLessThanFourQuestions && index === questions.length - 1}
            isExpanded={expandedQuestionId === question.id}
            onToggleExpand={(expanded) => {
              setExpandedQuestionId(expanded ? question.id : null)
            }}
          />
        ))}
      </div>

      {questions.length === 4 && (
        <Button
          className="mt-6 w-full font-semibold"
          onClick={() => {
            setIsGeneratingSummary(true)
            generateScriptFromAnswers({
              scriptId,
              instructions,
              writingStyle: writingStyle ?? "Professional",
              questionsAndAnswers: questions.map((q) => ({
                question: q.question,
                answer: q.answer ?? "",
              })),
            })
          }}
          disabled={isGeneratingSummary}
          data-testid="generate-summary-button"
        >
          {isGeneratingSummary ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating your script...
            </>
          ) : (
            "Generate script"
          )}
        </Button>
      )}

      {isGeneratingQuestion && (
        <div className="mt-4 flex items-center justify-center">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          <span>Generating next question...</span>
        </div>
      )}
    </div>
  )
}
