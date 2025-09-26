import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ChevronLeft,
  Clock,
  Coins,
  FileText,
  Target,
  Users,
  Zap,
} from "lucide-react"

import { ScriptData } from "./script-flow"

interface ScriptSummaryProps {
  data: ScriptData
  onConfirm: () => void
  onBack: () => void
}

export function ScriptSummary({ data, onConfirm, onBack }: ScriptSummaryProps) {
  return (
    <div className="mx-auto w-full max-w-4xl p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold">Script Summary</h1>
          <p className="mt-2 text-muted-foreground">
            Review your choices before generating the script
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Topic & Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Topic & Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Topic
                </h4>
                <p className="mt-1 text-sm">{data.topic}</p>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Key Points
                </h4>
                <div className="mt-2 space-y-1">
                  {data.keyPoints.map((point, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Badge variant="secondary" className="mt-0.5 text-xs">
                        {index + 1}
                      </Badge>
                      <span className="text-sm">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Style & Audience */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Style & Audience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Tone
                </h4>
                <Badge variant="outline" className="mt-1">
                  {data.tone}
                </Badge>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Target Audience
                </h4>
                <p className="mt-1 text-sm">{data.audience}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Duration & Credits */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Script Specifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Clock className="mr-2 h-5 w-5 text-primary" />
                  <span className="text-lg font-semibold">
                    {data.duration} min
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Duration</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <FileText className="mr-2 h-5 w-5 text-primary" />
                  <span className="text-lg font-semibold">
                    {data.targetWords}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Target Words</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Coins className="mr-2 h-5 w-5 text-primary" />
                  <span className="text-lg font-semibold">
                    {data.creditsUsed}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {data.creditsUsed > 1 ? "Credits" : "Credit"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <span className="font-medium">Total Cost</span>
              </div>
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-primary" />
                <span className="text-lg font-bold">{data.creditsUsed}</span>
                <span className="text-sm text-muted-foreground">
                  {data.creditsUsed > 1 ? "credits" : "credit"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between pt-6">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Edit
          </Button>

          <Button onClick={onConfirm} className="px-8">
            <Zap className="mr-2 h-4 w-4" />
            Generate Script
          </Button>
        </div>
      </div>
    </div>
  )
}
