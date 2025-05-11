import { QuestionCard } from "@/components/script/question-card"
import { WritingStyleSelect } from "@/components/script/writing-style-select"
import { Button } from "@/components/ui/button"
import { scriptCategoryQuestions } from "@/data/script-category-questions"
import { useScriptContext } from "@/hooks/use-script-context"
import { ScriptCategory } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { ChevronLeft, Loader2 } from "lucide-react"
import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"

type ScriptQuestionsProps = {
  scriptId: string
  instructions: string
  category: ScriptCategory
  editor: Editor | null
}

export function ScriptQuestions({
  scriptId,
  instructions,
  category,
  editor,
}: ScriptQuestionsProps) {
  const router = useRouter()
  const utils = api.useUtils()

  const [expandedQuestionId, setExpandedQuestionId] = useState(0)
  const [localAnswers, setLocalAnswers] = useState<Record<number, string>>({})

  const scriptCategory = scriptCategoryQuestions.find(
    (s) => s.category === category,
  )

  const { data: answers, isLoading: isLoadingAnswers } =
    api.scriptContext.getAnswers.useQuery(
      { scriptId },
      {
        refetchOnWindowFocus: false,
      },
    )

  const { mutate: updateAnswer, isPending: isUpdatingAnswer } =
    api.scriptContext.updateQuestionAnswer.useMutation({
      onSuccess: () => {
        utils.scriptContext.getAnswers.invalidate({ scriptId })
      },
    })

  const { mutate: generateScriptFromAnswers, isPending: isGeneratingScript } =
    api.scriptContext.generateScriptFromAnswers.useMutation({
      onSuccess: (script) => {
        if (!editor) return

        // Move to the end of the document
        editor.commands.setTextSelection(editor.state.doc.content.size)

        // Check if there's any content in the editor
        const hasContent = editor.state.doc.textContent.trim().length > 0

        // Add a blank line with a space character to avoid empty text node error
        editor.commands.insertContent(
          {
            type: "paragraph",
            content: [{ type: "text", text: " " }],
          },
          {
            updateSelection: true,
          },
        )

        // Only add the separator text if there's existing content
        if (hasContent) {
          editor.commands.setTextSelection(editor.state.doc.content.size)
          editor.commands.insertContent(
            {
              type: "paragraph",
              content: [{ type: "text", text: "Generated script 👇👇" }],
            },
            {
              updateSelection: true,
            },
          )
        }

        // Add the new content
        script.paragraphs.forEach((paragraph) => {
          // Move to the end before each paragraph
          editor.commands.setTextSelection(editor.state.doc.content.size)
          editor.commands.insertContent(
            {
              type: "paragraph",
              content: [{ type: "text", text: paragraph }],
            },
            {
              updateSelection: true,
            },
          )
        })

        // Dispatch a custom event to notify the suggestions hook
        const event = new CustomEvent("scriptGenerated")
        window.dispatchEvent(event)
      },
    })

  const { writingStyle, handleChangeWritingStyle, handleChangeShowQuestions } =
    useScriptContext({ scriptId, editor })

  useEffect(() => {
    if (answers) {
      setLocalAnswers(
        answers.reduce(
          (acc, answer) => {
            acc[answer.questionNumber] = answer.answer
            return acc
          },
          {} as Record<number, string>,
        ),
      )
    }
  }, [answers])

  const handleAnswerChange = (questionNumber: number, answer: string) => {
    setLocalAnswers((prev) => ({ ...prev, [questionNumber]: answer }))
  }

  const handleNextQuestion = (questionNumber: number) => {
    const answer = localAnswers[questionNumber] ?? ""
    const existingAnswer =
      answers?.find((a) => a.questionNumber === questionNumber)?.answer ?? ""

    // Only update if the answer is different
    if (answer !== existingAnswer) {
      updateAnswer(
        { scriptId, questionNumber, answer },
        {
          onSuccess: () => {
            if (questionNumber !== 4) {
              setExpandedQuestionId(questionNumber + 1)
            }
          },
        },
      )
      return
    }

    if (questionNumber !== 4) {
      setExpandedQuestionId(questionNumber + 1)
    }
  }

  const shouldShowQuestionCard = (questionNumber: number) => {
    // If there are no answers, show the first question
    if (questionNumber === 1) return true

    // Check if there's an answer for the previous question
    if (
      answers?.find((answer) => answer.questionNumber === questionNumber - 1)
    ) {
      return true
    }
  }

  const handleGenerateScriptFromAnswers = () => {
    generateScriptFromAnswers({
      scriptId,
      instructions,
      writingStyle: writingStyle ?? "Professional",
      questionsAndAnswers:
        scriptCategory?.questions.map((q, index) => ({
          question: q.question,
          answer: localAnswers[index + 1] ?? "",
        })) ?? [],
    })
  }

  if (isLoadingAnswers) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-[320px] flex-col sm:w-[520px] sm:max-w-lg">
      <div className="mb-4 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className=""
            onClick={handleChangeShowQuestions}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h3 className="text-lg font-semibold">{category}</h3>
        </div>

        <span className="text-sm text-muted-foreground">
          Answer a few questions to generate your script
        </span>
      </div>

      <div className="space-y-2">
        {scriptCategory?.questions.map((question, index) => {
          const questionNumber = index + 1
          const isLastQuestion = questionNumber === 4

          if (shouldShowQuestionCard(questionNumber)) {
            return (
              <QuestionCard
                key={question.question}
                question={question}
                answer={localAnswers?.[questionNumber]}
                onAnswerChange={(answer) =>
                  handleAnswerChange(questionNumber, answer)
                }
                onLastQuestionBlur={() => handleNextQuestion(questionNumber)}
                onNext={
                  isLastQuestion
                    ? handleGenerateScriptFromAnswers
                    : () => handleNextQuestion(questionNumber)
                }
                isLast={isLastQuestion}
                isExpanded={expandedQuestionId === questionNumber}
                onToggleExpand={(expanded) => {
                  setExpandedQuestionId(expanded ? questionNumber : 0)
                }}
                isLoading={
                  isGeneratingScript ||
                  (isLastQuestion ? false : isUpdatingAnswer)
                }
              />
            )
          }

          return null
        })}
      </div>
    </div>
  )
}
