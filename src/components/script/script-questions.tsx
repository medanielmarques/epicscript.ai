import { QuestionCard } from "@/components/script/question-card"
import { WritingStyleSelect } from "@/components/script/writing-style-select"
import { Button } from "@/components/ui/button"
import { scriptCategoryQuestions } from "@/data/script-category-questions"
import { useScriptContext } from "@/hooks/use-script-context"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { ChevronLeft, Loader2 } from "lucide-react"
import { useRouter } from "next/router"
import React, { useState } from "react"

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
  const router = useRouter()
  const utils = api.useUtils()

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>()
  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>({})

  const scriptCategory = scriptCategoryQuestions.find(
    (s) => s.category === "Storytelling",
  )

  const { data: answers, isLoading: isLoadingAnswers } =
    api.scriptContext.getAnswers.useQuery({ scriptId })

  const { mutate: updateAnswer } =
    api.scriptContext.updateQuestionAnswer.useMutation({
      onSuccess: () => {
        utils.scriptContext.getAnswers.invalidate({ scriptId })
      },
    })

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

  const handleAnswerChange = (questionNumber: number, answer: string) => {
    setLocalAnswers((prev) => ({ ...prev, [questionNumber]: answer }))
  }

  const handleNextQuestion = (questionNumber: number) => {
    const answer = localAnswers[questionNumber]
    console.log(answer)
    console.log(questionNumber)
    console.log(localAnswers)

    updateAnswer({ scriptId, questionNumber, answer: answer ?? "" })
  }

  if (isLoadingAnswers) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  const shouldShowQuestionCard = (questionNumber: number) => {
    // If there are no answers, show the first question
    if (questionNumber === 1) return true

    // Check if there's an answer for the previous question
    if (
      answers?.find((answer) => answer.questionNumber - 1 === questionNumber)
    ) {
      return true
    }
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
        {scriptCategory?.questions.map((question, index) => {
          const questionNumber = index + 1

          if (shouldShowQuestionCard(questionNumber)) {
            return (
              <QuestionCard
                key={question.question}
                question={question}
                answer={localAnswers?.[questionNumber]}
                onAnswerChange={(answer) =>
                  handleAnswerChange(questionNumber, answer)
                }
                onNext={() => handleNextQuestion(questionNumber)}
                isLast={index === 3}
                isExpanded={expandedQuestionId === question.question}
                onToggleExpand={(expanded) => {
                  setExpandedQuestionId(expanded ? question.question : null)
                }}
              />
            )
          }

          return null
        })}
      </div>

      {scriptCategory?.questions.length === 4 && (
        <Button
          className="mt-6 w-full font-semibold"
          onClick={() => {
            setIsGeneratingSummary(true)
            generateScriptFromAnswers({
              scriptId,
              instructions,
              writingStyle: writingStyle ?? "Professional",
              questionsAndAnswers: scriptCategory.questions.map((q, index) => ({
                question: q.question,
                answer: answers?.[index + 1]?.answer ?? "",
              })),
            })
          }}
          disabled={
            scriptCategory.questions.some(
              (q, index) => !answers?.[index + 1]?.answer,
            ) || isGeneratingSummary
          }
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
    </div>
  )
}
