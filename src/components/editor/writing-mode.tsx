import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  ChevronLeft,
  Clock,
  Copy,
  Download,
  FileText,
  RefreshCw,
  RotateCcw,
} from "lucide-react"
import { useEffect, useState } from "react"

import { ScriptData } from "./script-flow"

interface WritingModeProps {
  data: ScriptData
  onComplete: (script: string) => void
  onBack: () => void
}

export function WritingMode({ data, onComplete, onBack }: WritingModeProps) {
  const [script, setScript] = useState(data.generatedScript || "")
  const [originalScript] = useState(data.generatedScript || "")
  const [wordCount, setWordCount] = useState(0)
  const [estimatedDuration, setEstimatedDuration] = useState(0)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const { toast } = useToast()

  // Calculate word count and duration
  useEffect(() => {
    const words = script
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length
    setWordCount(words)
    setEstimatedDuration(Math.round((words / 160) * 10) / 10) // 160 words per minute
  }, [script])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script)
      toast({
        title: "Copied to clipboard",
        description: "Your script has been copied to clipboard",
      })
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Unable to copy script to clipboard",
        variant: "destructive",
      })
    }
  }

  const handleDownload = () => {
    const blob = new Blob([script], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `script-${data.topic.toLowerCase().replace(/\s+/g, "-")}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Download started",
      description: "Your script file is being downloaded",
    })
  }

  const handleReset = () => {
    setScript(originalScript)
    toast({
      title: "Script reset",
      description: "Script has been reset to the original version",
    })
  }

  const handleRegenerate = () => {
    setIsRegenerating(true)

    // Simulate regeneration
    setTimeout(() => {
      const regeneratedScript = generateNewScript(data)
      setScript(regeneratedScript)
      setIsRegenerating(false)
      toast({
        title: "Script regenerated",
        description: "A new version of your script has been generated",
      })
    }, 3000)
  }

  const generateNewScript = (scriptData: ScriptData): string => {
    // This would normally call your AI service with a different approach
    return `[REGENERATED SCRIPT - Alternative Version]

${scriptData.outline}

[This is an alternative ${scriptData.duration}-minute script with a different approach, new examples, and varied structure while maintaining the same core message and targeting ${scriptData.audience}.]

Alternative script generated with:
- Different opening hook
- Varied examples and case studies  
- Alternative call-to-action
- Same core message with fresh perspective

Tone: ${scriptData.tone}
Duration: ${scriptData.duration} minutes
Target words: ${scriptData.targetWords}`
  }

  const handleComplete = () => {
    onComplete(script)
    toast({
      title: "Script completed",
      description: "Your script is ready to use!",
    })
  }

  return (
    <div className="mx-auto w-full max-w-6xl p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Final Script</h1>
            <p className="text-muted-foreground">
              Review and edit your generated script
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex gap-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {wordCount} words
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />~{estimatedDuration} min
            </Badge>
          </div>
        </div>

        {/* Script Info Card */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              <div>
                <p className="font-medium">{data.topic}</p>
                <p className="text-muted-foreground">Topic</p>
              </div>
              <div>
                <p className="font-medium">{data.audience}</p>
                <p className="text-muted-foreground">Audience</p>
              </div>
              <div>
                <p className="font-medium">{data.tone}</p>
                <p className="text-muted-foreground">Tone</p>
              </div>
              <div>
                <p className="font-medium">{data.duration} min</p>
                <p className="text-muted-foreground">Target Duration</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Script Editor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Script Editor</span>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                {wordCount} / {data.targetWords} words
                <Separator orientation="vertical" className="h-4" />
                <Clock className="h-4 w-4" />~{estimatedDuration} min
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Your script will appear here..."
              className="min-h-[500px] resize-none font-mono text-sm leading-relaxed"
            />
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-between gap-4">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Outline
          </Button>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleCopy}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>

            <Button variant="outline" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>

            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>

            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={isRegenerating}
            >
              {isRegenerating ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Regenerating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </>
              )}
            </Button>

            <Button onClick={handleComplete} className="px-6">
              Complete Script
            </Button>
          </div>
        </div>

        {/* Progress Indicator */}
        <Card className="border-green-500/20 bg-green-50 dark:bg-green-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-sm font-medium text-green-700 dark:text-green-400">
                  Script Generation Complete
                </span>
              </div>
              <span className="text-xs text-green-600 dark:text-green-500">
                Ready to use • {wordCount} words • ~{estimatedDuration} min
                duration
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
