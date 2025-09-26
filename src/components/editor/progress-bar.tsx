import { Progress } from "@/components/ui/progress"
import { CheckIcon } from "lucide-react"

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
  const baseClasses = "flex items-center space-x-1.5"

  return baseClasses
}

function getStepIconClasses(status: "current" | "completed" | "pending") {
  const baseClasses =
    "w-4 h-4 rounded-full flex items-center justify-center text-xs"

  switch (status) {
    case "current":
      return `${baseClasses} bg-primary text-primary-foreground`
    case "completed":
      return `${baseClasses} bg-chart-2 text-chart-2-foreground`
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
        {status === "completed" ? (
          <CheckIcon className="h-4 w-4" />
        ) : (
          step.number
        )}
      </div>
      <span
        className={`text-xs ${
          status === "current"
            ? "font-semibold text-foreground"
            : "text-muted-foreground"
        }`}
      >
        {step.label}
      </span>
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
    <div className="flex items-center justify-between gap-4">
      {/* Steps compactos */}
      <div className="flex items-center space-x-3">
        {STEPS.map((step) => (
          <StepItem key={step.number} step={step} currentStep={currentStep} />
        ))}
      </div>

      {/* Progress compacto */}
      <div className="flex items-center gap-2">
        <Progress value={progress} className="h-1.5 w-20" />
        <span className="min-w-[32px] text-xs font-medium text-foreground">
          {progress}%
        </span>
      </div>
    </div>
  )
}
