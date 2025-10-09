import { DurationGrid } from "@/components/editor/guided-chat/duration-grid"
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
  onDurationChange: (duration: number, words: number, credits: number) => void
}

export function ScriptSummary({
  data,
  onConfirm,
  onBack,
  onDurationChange,
}: ScriptSummaryProps) {
  return (
    <div className="mx-auto w-full max-w-3xl p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Summary</h1>
          <p className="text-sm text-muted-foreground">
            Review your choices before generating the outline
          </p>
        </div>

        {/* Content Grid */}
        <div className="space-y-4">
          {/* Angle */}
          {data.angle && (
            <div className="rounded-lg border border-dashed border-primary/20 bg-primary/5 p-4 text-sm">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Lightbulb className="h-4 w-4" />
                <span className="font-medium">Chosen Angle</span>
              </div>
              <div className="space-y-1 text-muted-foreground">
                <p className="text-sm font-semibold text-foreground">
                  {data.angle.title}
                </p>
                <p className="text-xs">
                  <span className="font-medium text-foreground">Concept:</span>{" "}
                  {data.angle.concept}
                </p>
                <p className="text-xs">
                  <span className="font-medium text-foreground">Idea:</span>{" "}
                  {data.angle.idea}
                </p>
              </div>
            </div>
          )}

          {/* Duration Selection */}
          <div className="rounded-lg bg-muted/30 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              Choose Duration
            </div>

            <DurationGrid
              selected={data.duration}
              onSelect={onDurationChange}
            />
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
