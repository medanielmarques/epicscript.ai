import { Progress } from "@/components/ui/progress"

const STEPS = [
  { number: 1, label: "Guided" },
  { number: 2, label: "Outline" },
  { number: 3, label: "Writing" },
] as const

function getStepStatus(stepNumber: number, currentStep: number) {
  if (currentStep === stepNumber) return "current"
  if (currentStep > stepNumber) return "completed"
  return "pending"
}

function getStepClasses(status: "current" | "completed" | "pending") {
  const baseClasses = "flex items-center space-x-2"

  switch (status) {
    case "current":
      return `${baseClasses} text-primary font-semibold`
    case "completed":
      return `${baseClasses} text-chart-2`
    default:
      return `${baseClasses} text-muted-foreground`
  }
}

function getStepIconClasses(status: "current" | "completed" | "pending") {
  const baseClasses =
    "w-5 h-5 rounded-full flex items-center justify-center text-xs"

  switch (status) {
    case "current":
      return `${baseClasses} bg-primary/20 text-primary`
    case "completed":
      return `${baseClasses} bg-chart-2/20 text-chart-2`
    default:
      return `${baseClasses} bg-muted text-muted-foreground`
  }
}

function StepItem({
  step,
  currentStep,
}: {
  step: (typeof STEPS)[number]
  currentStep: number
}) {
  const status = getStepStatus(step.number, currentStep)

  return (
    <div className={getStepClasses(status)}>
      <div className={getStepIconClasses(status)}>
        {status === "completed" ? "✓" : step.number}
      </div>
      <span className="text-xs">{step.label}</span>
    </div>
  )
}

export function ProgressBar({
  progress,
  currentStep,
}: {
  progress: number
  currentStep: number
}) {
  return (
    <div className="flex items-center gap-8">
      {/* Steps na esquerda */}
      <div className="flex items-center space-x-4">
        {STEPS.map((step) => (
          <StepItem key={step.number} step={step} currentStep={currentStep} />
        ))}
      </div>

      {/* Progress Section na direita */}
      <div className="flex items-center gap-2">
        {/* Progress Info */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex w-full items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">
                Step {currentStep}/{STEPS.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span className="text-xs font-medium text-foreground">
                {progress}%
              </span>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="flex w-44 items-center gap-2">
            <Progress value={progress} className="h-2 flex-1" />
          </div>
        </div>
      </div>
    </div>
  )
}
