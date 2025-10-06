import { ScriptData } from "@/components/editor/types"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, FileText, Lightbulb, Target, Zap } from "lucide-react"
import { useEffect, useState } from "react"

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
    const angleTitle = scriptData.angle?.title ?? "Chosen direction"

    return `<hook>
Establish the angle: ${angleTitle}.
Use the intro to conectar os pontos mais fortes que surgiram nas respostas do usuário.
</hook>

<outline>
Conecte a narrativa usando os detalhes respondidos nas perguntas de descoberta e direção.
Reforce o objetivo principal do vídeo e como isso gera valor.
</outline>

<conclusion>
Deixe claro qual é o próximo passo e amarre com a chamada para ação definida.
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
                <p className="font-medium">
                  {data.angle?.title ?? "Chosen angle"}
                </p>
                <p className="text-muted-foreground">Angle</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
