import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { ScriptQuestion } from "@/types/script"
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
} from "lucide-react"
import { useEffect, useRef } from "react"

type QuestionCardProps = {
  question: ScriptQuestion
  answer?: string
  onAnswerChange: (answer: string) => void
  onNext: () => void
  onLastQuestionBlur: () => void
  isLast: boolean
  isExpanded: boolean
  isLoading: boolean
  onToggleExpand: (expanded: boolean) => void
  className?: string
}

export function QuestionCard({
  question,
  answer,
  onAnswerChange,
  onNext,
  onLastQuestionBlur,
  isLast,
  isExpanded,
  isLoading,
  onToggleExpand,
  className,
}: QuestionCardProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isExpanded && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isExpanded])

  return (
    <Card
      className={cn("w-[320px] max-w-[320px] sm:w-full sm:max-w-md", className)}
      data-testid="question-card"
    >
      <Collapsible open={isExpanded} onOpenChange={onToggleExpand}>
        <CollapsibleTrigger asChild>
          <CardHeader className="flex cursor-pointer px-4 py-3">
            <div className="flex flex-col">
              <div className="flex flex-row items-center justify-between gap-2">
                <div className="flex flex-row items-center gap-2">
                  {answer ? (
                    <CheckCircle2
                      className={cn(
                        "h-5 w-5",
                        answer ? "text-green-500" : "text-gray-300",
                      )}
                    />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-300" />
                  )}

                  <h3
                    className={cn(
                      "font-semibold",
                      answer
                        ? "text-gray-700 dark:text-gray-200"
                        : "text-gray-500 dark:text-gray-400",
                    )}
                  >
                    {question.title}
                  </h3>
                </div>

                <div className="text-gray-500 hover:bg-transparent hover:text-gray-500">
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              </div>

              {answer && !isExpanded && (
                <div className="ml-7">
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {answer.slice(0, 30)}
                    {answer.length > 30 ? "..." : ""}
                  </p>
                </div>
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-gray-800 dark:text-gray-200">
                {question.question}
              </p>
              <Textarea
                ref={textareaRef}
                value={answer || ""}
                onChange={(e) => onAnswerChange(e.target.value)}
                onBlur={isLast ? onLastQuestionBlur : undefined}
                className="min-h-20 rounded-lg"
                data-testid="question-answer-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {question.suggestions?.map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="h-9 cursor-pointer rounded-lg bg-gray-100 text-sm font-medium text-gray-800 hover:bg-gray-200 hover:text-gray-800 dark:bg-zinc-600 dark:text-gray-200 dark:hover:bg-zinc-700 dark:hover:text-gray-200"
                  onClick={() => {
                    const currentAnswer = answer || ""
                    const newAnswer = currentAnswer
                      ? `${currentAnswer}, ${suggestion}`
                      : suggestion
                    onAnswerChange(newAnswer)
                  }}
                  data-testid={`suggestion-badge-${index}`}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </CardContent>

          <CardFooter>
            <Button
              onClick={onNext}
              size="sm"
              className="w-32 font-semibold"
              disabled={!answer || isLoading}
              data-testid="next-question-button"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isLast ? (
                "Generate script"
              ) : (
                "Next"
              )}
            </Button>
          </CardFooter>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
