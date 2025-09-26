import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, FileText, Lightbulb, Target, Zap } from "lucide-react"
import { useEffect, useState } from "react"

import { ScriptData } from "./script-flow"

interface GeneratingScreenProps {
  data: ScriptData
  onComplete: (outline: string) => void
}

interface GenerationStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  duration: number
}

const GENERATION_STEPS: GenerationStep[] = [
  {
    id: "analyzing",
    title: "Analyzing Requirements",
    description: "Processing your topic and audience preferences",
    icon: <Target className="h-6 w-6" />,
    duration: 2000,
  },
  {
    id: "hook",
    title: "Creating Hook",
    description: "Crafting a compelling opening for your video",
    icon: <Lightbulb className="h-6 w-6" />,
    duration: 3000,
  },
  {
    id: "structure",
    title: "Structuring Content",
    description: "Organizing your key points into a logical flow",
    icon: <FileText className="h-6 w-6" />,
    duration: 3500,
  },
  {
    id: "finalizing",
    title: "Finalizing",
    description: "Adding conclusion and call-to-action",
    icon: <Zap className="h-6 w-6" />,
    duration: 1500,
  },
]

export function GeneratingScreen({ data, onComplete }: GeneratingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<string[]>([])

  useEffect(() => {
    let totalTime = 0
    const stepDurations = GENERATION_STEPS.map((step) => step.duration)
    const totalDuration = stepDurations.reduce(
      (sum, duration) => sum + duration,
      0,
    )

    const runSteps = async () => {
      for (let i = 0; i < GENERATION_STEPS.length; i++) {
        setCurrentStep(i)

        const stepDuration = stepDurations[i]!
        const startTime = Date.now()

        // Animate progress for current step
        const progressInterval = setInterval(() => {
          const elapsed = Date.now() - startTime
          const stepProgress = Math.min((elapsed / stepDuration) * 100, 100)
          const overallProgress =
            ((totalTime + (elapsed / stepDuration) * stepDuration) /
              totalDuration) *
            100
          setProgress(Math.min(overallProgress, 100))
        }, 50)

        // Wait for step duration
        await new Promise((resolve) => setTimeout(resolve, stepDuration))
        clearInterval(progressInterval)

        totalTime += stepDuration
        setCompletedSteps((prev) => [...prev, GENERATION_STEPS[i]!.id])
      }

      // Generate the outline
      setTimeout(() => {
        const generatedOutline = generateOutline(data)
        onComplete(generatedOutline)
      }, 500)
    }

    runSteps()
  }, [data, onComplete])

  const generateOutline = (scriptData: ScriptData): string => {
    const hookContent =
      scriptData.tone === "storytelling"
        ? `Once upon a time, ${scriptData.topic.toLowerCase()}...`
        : `Did you know that ${scriptData.topic.toLowerCase()}?`

    return `<hook>
${hookContent}

This opening will immediately grab your ${scriptData.audience}'s attention and make them want to keep watching.
</hook>

<intro>
In this ${scriptData.duration}-minute video, we'll explore ${scriptData.topic}. 

Whether you're ${scriptData.audience.toLowerCase()}, this content will provide actionable insights you can implement right away.
</intro>

<main_points>
${scriptData.keyPoints
  .map(
    (point, index) => `${index + 1}. ${point}
   - Key insight about ${point.toLowerCase()}
   - Practical application for ${scriptData.audience.toLowerCase()}
   - Real-world example or case study`,
  )
  .join("\n\n")}
</main_points>

<conclusion>
To wrap up, ${scriptData.topic.toLowerCase()} is crucial for ${scriptData.audience.toLowerCase()}.

The key takeaways are:
${scriptData.keyPoints.map((point) => `• ${point}`).join("\n")}

Ready to take action? Start implementing these insights today and see the difference they make in your journey.

Don't forget to like this video if it helped you, and subscribe for more content like this!
</conclusion>`
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold">Generating Your Script</h1>
          <p className="mt-2 text-muted-foreground">
            Our AI is crafting your personalized script...
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-center text-sm text-muted-foreground">
            {Math.round(progress)}% complete
          </p>
        </div>

        {/* Generation Steps */}
        <div className="space-y-4">
          {GENERATION_STEPS.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id)
            const isCurrent = currentStep === index
            const isUpcoming = currentStep < index

            return (
              <Card
                key={step.id}
                className={`transition-all duration-300 ${
                  isCurrent
                    ? "border-primary bg-primary/5 shadow-md"
                    : isCompleted
                      ? "border-green-500/50 bg-green-50 dark:bg-green-950/20"
                      : "border-muted"
                }`}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div
                    className={`rounded-full p-2 transition-colors ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : isCurrent
                          ? "animate-pulse bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      step.icon
                    )}
                  </div>

                  <div className="flex-1">
                    <h3
                      className={`font-medium ${
                        isCurrent
                          ? "text-primary"
                          : isCompleted
                            ? "text-green-700 dark:text-green-400"
                            : isUpcoming
                              ? "text-muted-foreground"
                              : ""
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </div>

                  {isCurrent && (
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                      <span className="text-sm text-primary">
                        Processing...
                      </span>
                    </div>
                  )}

                  {isCompleted && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Script Info */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center text-sm">
              <div>
                <p className="font-medium">{data.duration} minutes</p>
                <p className="text-muted-foreground">Duration</p>
              </div>
              <div>
                <p className="font-medium">{data.targetWords} words</p>
                <p className="text-muted-foreground">Target Words</p>
              </div>
              <div>
                <p className="font-medium">{data.tone}</p>
                <p className="text-muted-foreground">Tone</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
