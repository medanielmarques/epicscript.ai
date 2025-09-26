import { DurationGrid } from "@/components/editor/guided-chat/duration-grid"
import { QuickPicks } from "@/components/editor/guided-chat/quick-picks"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

interface GuidedModeProps {
  onComplete: (data: any) => void
  onProgressUpdate: (progress: number) => void
}

interface FormData {
  topic: string
  tone: string
  audience: string
  duration: number
  targetWords: number
  creditsUsed: number
  keyPoints: string[]
}

const STEPS = [
  { id: "topic", title: "What's your video about?", progress: 20 },
  { id: "tone", title: "Choose your tone", progress: 40 },
  { id: "audience", title: "Who's your audience?", progress: 60 },
  { id: "duration", title: "Video duration", progress: 80 },
  { id: "keypoints", title: "Key points to cover", progress: 100 },
]

export function GuidedChat({ onComplete, onProgressUpdate }: GuidedModeProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<FormData>({
    topic: "",
    tone: "",
    audience: "",
    duration: 0,
    targetWords: 0,
    creditsUsed: 0,
    keyPoints: [],
  })

  const currentStepData = STEPS[currentStep]

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      const nextStep = currentStep + 1
      setCurrentStep(nextStep)
      onProgressUpdate(STEPS[nextStep]?.progress ?? 0)
    } else {
      const scriptData = {
        ...formData,
        structure: {
          hook: `Compelling opening about ${formData.topic}`,
          outline: formData.keyPoints,
          payoff: `Main value proposition for ${formData.audience}`,
          conclusion: `Strong call-to-action related to ${formData.topic}`,
        },
        generatedScript: generateScript(formData),
      }
      onComplete(scriptData)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1
      setCurrentStep(prevStep)
      onProgressUpdate(STEPS[prevStep]?.progress ?? 0)
    }
  }

  const generateScript = (data: FormData) => {
    return `<hook>
${
  data.tone === "storytelling" ? "Once upon a time..." : "Did you know that..."
} ${data.topic}
</hook>

<outline>
${data.keyPoints.map((point) => `• ${point}`).join("\n")}
</outline>

<payoff>
This is exactly what ${data.audience} needs to know about ${data.topic}.
</payoff>

<conclusion>
Ready to take action? Start implementing these insights today!
</conclusion>`
  }

  const canProceed = () => {
    switch (currentStepData?.id) {
      case "topic":
        return formData.topic.trim().length > 0
      case "tone":
        return formData.tone.length > 0
      case "audience":
        return formData.audience.trim().length > 0
      case "duration":
        return formData.duration > 0
      case "keypoints":
        return formData.keyPoints.length > 0
      default:
        return false
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            {currentStepData?.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step Content */}
          {currentStepData?.id === "topic" && (
            <div className="space-y-4">
              <Textarea
                placeholder="Describe your video topic..."
                value={formData.topic}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, topic: e.target.value }))
                }
                className="min-h-[100px]"
              />
              <div className="text-sm text-muted-foreground">
                <p className="mb-2 font-medium">Examples:</p>
                <ul className="space-y-1">
                  <li>• "How to start a successful online business"</li>
                  <li>• "5 productivity hacks that changed my life"</li>
                  <li>• "The science behind better sleep"</li>
                </ul>
              </div>
            </div>
          )}

          {currentStepData?.id === "tone" && (
            <div className="space-y-4">
              <QuickPicks
                options={[
                  { label: "Formal", value: "formal" },
                  { label: "Casual", value: "casual" },
                  { label: "Storytelling", value: "storytelling" },
                  { label: "Educational", value: "educational" },
                ]}
                selected={formData.tone}
                onSelect={(tone) => setFormData((prev) => ({ ...prev, tone }))}
                showChat={true}
                onChatSubmit={(message) =>
                  setFormData((prev) => ({ ...prev, tone: message }))
                }
                chatPlaceholder="Or describe your preferred tone..."
              />
              <div className="text-sm text-muted-foreground">
                <p className="mb-2 font-medium">Tone Examples:</p>
                <ul className="space-y-1">
                  <li>
                    • <strong>Formal:</strong> Professional, authoritative
                  </li>
                  <li>
                    • <strong>Casual:</strong> Friendly, conversational
                  </li>
                  <li>
                    • <strong>Storytelling:</strong> Narrative, engaging
                  </li>
                  <li>
                    • <strong>Educational:</strong> Informative, clear
                  </li>
                </ul>
              </div>
            </div>
          )}

          {currentStepData?.id === "audience" && (
            <div className="space-y-4">
              <Input
                placeholder="Who is your target audience?"
                value={formData.audience}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, audience: e.target.value }))
                }
              />
              <div className="text-sm text-muted-foreground">
                <p className="mb-2 font-medium">Examples:</p>
                <ul className="space-y-1">
                  <li>• "Entrepreneurs and small business owners"</li>
                  <li>• "Students preparing for exams"</li>
                  <li>• "Fitness enthusiasts and beginners"</li>
                </ul>
              </div>
            </div>
          )}

          {currentStepData?.id === "duration" && (
            <DurationGrid
              selected={formData.duration}
              onSelect={(duration, words, credits) =>
                setFormData((prev) => ({
                  ...prev,
                  duration,
                  targetWords: words,
                  creditsUsed: credits,
                }))
              }
            />
          )}

          {currentStepData?.id === "keypoints" && (
            <div className="space-y-4">
              <div className="space-y-2">
                {formData.keyPoints.map((point, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant="secondary">{index + 1}</Badge>
                    <span className="flex-1">{point}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          keyPoints: prev.keyPoints.filter(
                            (_, i) => i !== index,
                          ),
                        }))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a key point..."
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      const input = e.target as HTMLInputElement
                      if (input.value.trim()) {
                        setFormData((prev) => ({
                          ...prev,
                          keyPoints: [...prev.keyPoints, input.value.trim()],
                        }))
                        input.value = ""
                      }
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    const input = document.querySelector(
                      'input[placeholder="Add a key point..."]',
                    ) as HTMLInputElement
                    if (input?.value.trim()) {
                      setFormData((prev) => ({
                        ...prev,
                        keyPoints: [...prev.keyPoints, input.value.trim()],
                      }))
                      input.value = ""
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button onClick={handleNext} disabled={!canProceed()}>
              {currentStep === STEPS.length - 1 ? "Generate Script" : "Next"}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
