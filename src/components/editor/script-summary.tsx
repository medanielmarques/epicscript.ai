import { ScriptData } from "@/components/editor/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChevronLeft,
  Clock,
  FileText,
  Lightbulb,
  ListChecks,
  Zap,
} from "lucide-react"

interface ScriptSummaryProps {
  data: ScriptData
  onConfirm: () => void
  onBack: () => void
}

export function ScriptSummary({ data, onConfirm, onBack }: ScriptSummaryProps) {
  return (
    <div className="mx-auto w-full max-w-xl p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Script Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            Review your choices before generating the script
          </p>
        </div>

        {/* Content Grid */}
        <div className="space-y-4">
          {/* Topic & Angle */}
          <div className="space-y-3 rounded-lg bg-muted/30 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4" />
              Topic & Angle
            </div>

            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Topic
              </div>
              <p className="text-sm leading-relaxed">{data.topic}</p>
            </div>

            {data.angle && (
              <div className="rounded-lg border border-dashed border-primary/20 bg-primary/5 p-3 text-sm">
                <div className="mb-2 flex items-center gap-2 text-primary">
                  <Lightbulb className="h-4 w-4" />
                  <span className="font-medium">Chosen Angle</span>
                </div>
                <div className="space-y-1 text-muted-foreground">
                  <p className="text-sm font-semibold text-foreground">
                    {data.angle.title}
                  </p>
                  <p className="text-xs">
                    <span className="font-medium text-foreground">
                      Concept:
                    </span>{" "}
                    {data.angle.concept}
                  </p>
                  <p className="text-xs">
                    <span className="font-medium text-foreground">Idea:</span>{" "}
                    {data.angle.idea}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Discovery Answers */}
          {(data.followUpAnswers.length > 0 ||
            data.directionAnswers.length > 0) && (
            <div className="space-y-3 rounded-lg bg-muted/30 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <ListChecks className="h-4 w-4" />
                Discovery Details
              </div>

              <div className="space-y-3">
                {data.followUpAnswers.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Context
                    </div>
                    <div className="space-y-2">
                      {data.followUpAnswers.map((detail) => (
                        <div
                          key={detail.question}
                          className="rounded-md border border-border/40 bg-background p-3 text-xs"
                        >
                          <p className="font-medium text-foreground">
                            {detail.question}
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            {detail.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {data.directionAnswers.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Direction
                    </div>
                    <div className="space-y-2">
                      {data.directionAnswers.map((detail) => (
                        <div
                          key={detail.question}
                          className="rounded-md border border-border/40 bg-background p-3 text-xs"
                        >
                          <p className="font-medium text-foreground">
                            {detail.question}
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            {detail.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Specifications */}
          <div className="rounded-lg bg-muted/30 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              Script Specifications
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{data.duration}</div>
                <div className="text-xs text-muted-foreground">min</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Duration
                </div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold">{data.targetWords}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Target Words
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-muted-foreground"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Edit
          </Button>

          <Button onClick={onConfirm} className="px-6">
            <Zap className="mr-2 h-4 w-4" />
            Generate Outline
          </Button>
        </div>
      </div>
    </div>
  )
}
