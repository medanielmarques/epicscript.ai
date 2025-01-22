import { QuestionCard } from "@/components/script/question-card"
import { WritingStyleSelect } from "@/components/script/writing-style-select"
import { Button } from "@/components/ui/button"
import { useScriptContext } from "@/hooks/use-script-context"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { ChevronLeft, Loader2 } from "lucide-react"
import { useRouter } from "next/router"
import * as React from "react"

type ScriptQuestionsProps = {
  scriptId: string
  instructions: string
  className?: string
  editor: Editor | null
}

export function ScriptQuestions({
  scriptId,
  instructions,
  className,
  editor,
}: ScriptQuestionsProps) {
  const [isGeneratingSummary, setIsGeneratingSummary] = React.useState(false)
  const [expandedQuestionId, setExpandedQuestionId] = React.useState<
    string | null
  >(null)
  const [localAnswers, setLocalAnswers] = React.useState<
    Record<string, string>
  >({})

  const router = useRouter()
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

  const { mutate: updateScript } = api.script.update.useMutation()

  const { mutate: generateScriptFromAnswers } =
    api.scriptContext.generateScriptFromAnswers.useMutation({
      onSuccess: (script) => {
        if (!editor) return

        // Move to the end of the document
        editor.commands.setTextSelection(editor.state.doc.content.size)

        // Add a blank line
        editor.commands.insertContent({
          type: "paragraph",
          content: [{ type: "text", text: "" }],
        })

        // Add the new content
        script.paragraphs.forEach((paragraph) => {
          editor.commands.insertContent({
            type: "paragraph",
            content: [{ type: "text", text: paragraph }],
          })
        })
      },
      onSettled() {
        setIsGeneratingSummary(false)
      },
    })

  const { writingStyle, handleChangeWritingStyle } = useScriptContext(scriptId)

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

  const handleNextQuestion = () => {
    if (questions.find((q) => q.answer) && questions.length < 4) {
      generateQuestion({ scriptId, instructions })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className={className}>
      <Button
        variant="ghost"
        size="default"
        className="mb-1 flex items-center gap-1 pl-0"
        onClick={() => router.back()}
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </Button>

      <div className="mb-4 flex items-center">
        <WritingStyleSelect
          value={writingStyle ?? undefined}
          onValueChange={handleChangeWritingStyle}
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
            onNext={handleNextQuestion}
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
          disabled={questions.some((q) => !q.answer) || isGeneratingSummary}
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
