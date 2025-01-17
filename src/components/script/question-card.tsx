import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { ScriptQuestion } from "@/types/script"
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Trash2,
} from "lucide-react"
import { useState } from "react"

type QuestionCardProps = {
  question: ScriptQuestion
  onAnswerChange: (answer: string) => void
  onAnswerBlur: () => void
  onDelete: () => void
  onNext: () => void
  isLast: boolean
  isFirst: boolean
  className?: string
}

export function QuestionCard({
  question,
  onAnswerChange,
  onAnswerBlur,
  onDelete,
  onNext,
  isLast,
  isFirst,
  className,
}: QuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <Card className={cn("w-full", className)} data-testid="question-card">
      <CardHeader
        className="flex cursor-pointer flex-row items-center justify-between"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          {question.answer ? (
            <CheckCircle2
              className={cn(
                "h-5 w-5",
                question.answer ? "text-green-500" : "text-gray-300",
              )}
            />
          ) : (
            <Circle className="h-5 w-5 text-gray-300" />
          )}

          <h3 className="text-lg font-semibold">{question.title}</h3>
        </div>
        <Button variant="ghost" size="icon">
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </Button>
      </CardHeader>

      {isExpanded && (
        <>
          <CardContent className="space-y-4">
            <p className="text-gray-700">{question.question}</p>
            <Textarea
              value={question.answer || ""}
              onChange={(e) => onAnswerChange(e.target.value)}
              onBlur={onAnswerBlur}
              className="min-h-[100px] resize-none"
              data-testid="question-answer-input"
            />
            <div className="flex flex-wrap gap-2">
              {question.suggestions?.map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer hover:bg-secondary/80"
                  onClick={() => {
                    const currentAnswer = question.answer || ""
                    const newAnswer = currentAnswer
                      ? `${currentAnswer} ${suggestion}`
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

          <CardFooter className="flex justify-between">
            {!isFirst && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="text-red-500 hover:bg-red-50 hover:text-red-600"
                data-testid="delete-question-button"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
            {!isLast && (
              <Button
                onClick={onNext}
                size="sm"
                data-testid="next-question-button"
              >
                Next
              </Button>
            )}
          </CardFooter>
        </>
      )}
    </Card>
  )
}
