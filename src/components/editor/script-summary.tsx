import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronLeft, Clock, FileText, Zap } from "lucide-react"

import { ScriptData } from "./script-flow"

interface ScriptSummaryProps {
  data: ScriptData
  onConfirm: () => void
  onBack: () => void
}

export function ScriptSummary({ data, onConfirm, onBack }: ScriptSummaryProps) {
  return (
    <div className="mx-auto w-full max-w-2xl p-8">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Script Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            Review your choices before generating the script
          </p>
        </div>

        {/* Content Grid */}
        <div className="space-y-6">
          {/* Topic & Content */}
          <div className="space-y-4 rounded-lg bg-muted/30 p-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4" />
              Topic & Content
            </div>

            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Topic
              </div>
              <p className="text-sm leading-relaxed">{data.topic}</p>
            </div>
          </div>

          {/* Style & Audience */}
          <div className="space-y-4 rounded-lg bg-muted/30 p-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4" />
              Style & Audience
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Tone
                </div>
                <Badge variant="secondary" className="text-xs">
                  {data.tone}
                </Badge>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Target Audience
                </div>
                <p className="text-sm">{data.audience}</p>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="rounded-lg bg-muted/30 p-6">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              Script Specifications
            </div>

            <div className="grid grid-cols-2 gap-6">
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
        <div className="flex items-center justify-between pt-4">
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
            Generate Script
          </Button>
        </div>
      </div>
    </div>
  )
}
