import { DurationGrid } from "@/components/editor/guided-chat/duration-grid"
import { QuickPicks } from "@/components/editor/guided-chat/quick-picks"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useUser } from "@clerk/nextjs"
import { Bot, ChevronLeft, ChevronRight, User } from "lucide-react"
import Image from "next/image"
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
}

interface ChatMessage {
  id: string
  type: "user" | "bot"
  content: string
  stepId?: string
}

const STEPS = [
  { id: "audience", title: "Who's your audience?", progress: 25 },
  { id: "topic", title: "What's your video about?", progress: 50 },
  { id: "tone", title: "Choose your tone", progress: 75 },
  { id: "duration", title: "Video duration", progress: 100 },
]

export function GuidedChat({ onComplete, onProgressUpdate }: GuidedModeProps) {
  const { user } = useUser()
  const [currentStep, setCurrentStep] = useState(0)
  const [isChatMode, setIsChatMode] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [formData, setFormData] = useState<FormData>({
    topic: "",
    tone: "",
    audience: "",
    duration: 0,
    targetWords: 0,
    creditsUsed: 0,
  })

  const currentStepData = STEPS[currentStep]

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      const nextStep = currentStep + 1
      setCurrentStep(nextStep)
      onProgressUpdate(STEPS[nextStep]?.progress ?? 0)

      // Ativa o modo chat após a primeira pergunta (audience) ser respondida
      if (currentStep === 0) {
        setIsChatMode(true)
        // Adiciona a resposta do usuário como primeira mensagem do chat
        const userMessage: ChatMessage = {
          id: Date.now().toString(),
          type: "user",
          content: formData.audience,
          stepId: "audience",
        }
        setChatMessages([userMessage])

        // Adiciona a próxima pergunta como mensagem do bot
        const nextStepData = STEPS[nextStep]
        if (nextStepData) {
          const botMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: nextStepData.title,
            stepId: nextStepData.id,
          }
          setChatMessages((prev) => [...prev, botMessage])
        }
      } else if (isChatMode) {
        // Adiciona a próxima pergunta como mensagem do bot
        const nextStepData = STEPS[nextStep]
        if (nextStepData) {
          const botMessage: ChatMessage = {
            id: Date.now().toString(),
            type: "bot",
            content: nextStepData.title,
            stepId: nextStepData.id,
          }
          setChatMessages((prev) => [...prev, botMessage])
        }
      }
    } else {
      const scriptData = {
        ...formData,
        structure: {
          hook: `Compelling opening about ${formData.topic}`,
          outline: "outline",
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

  const handleChatResponse = (response: string) => {
    // Adiciona a resposta do usuário ao chat
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: response,
      stepId: currentStepData?.id,
    }
    setChatMessages((prev) => [...prev, userMessage])

    // Atualiza os dados do formulário baseado no step atual
    if (currentStepData?.id === "topic") {
      setFormData((prev) => ({ ...prev, topic: response }))
    } else if (currentStepData?.id === "tone") {
      setFormData((prev) => ({ ...prev, tone: response }))
    }

    // Avança para o próximo step
    setTimeout(() => {
      handleNext()
    }, 100)
  }

  const handleDurationSelect = (
    duration: number,
    words: number,
    credits: number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      duration,
      targetWords: words,
      creditsUsed: credits,
    }))

    if (isChatMode) {
      // Adiciona a resposta do usuário ao chat
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        type: "user",
        content: `${duration} minutes`,
        stepId: "duration",
      }
      setChatMessages((prev) => [...prev, userMessage])

      // Avança para finalizar
      setTimeout(() => {
        handleNext()
      }, 100)
    }
  }

  const generateScript = (data: FormData) => {
    return `<hook>
${
  data.tone === "storytelling" ? "Once upon a time..." : "Did you know that..."
} ${data.topic}
</hook>

<outline>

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
      default:
        return false
    }
  }

  if (isChatMode) {
    return (
      <div className="mx-auto flex h-screen max-w-3xl flex-col">
        <div className="flex-shrink-0 py-6">
          <h2 className="text-center text-2xl font-semibold">
            Let's build your script together
          </h2>
        </div>
        <div className="flex flex-1 flex-col space-y-6 px-4">
          {/* Chat Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto">
            {chatMessages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex max-w-[80%] items-start gap-3 ${
                    message.type === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-full ${
                      message.type === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {message.type === "user" ? (
                      user?.imageUrl ? (
                        <Image
                          src={user.imageUrl}
                          alt={user.firstName || "User"}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-4 w-4" />
                      )
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  <div
                    className={`rounded-lg px-4 py-2 ${
                      message.type === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Current Step Input */}
          {currentStepData?.id === "topic" && (
            <div className="space-y-4">
              <Textarea
                placeholder="Describe your video topic..."
                className="min-h-[100px]"
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    e.currentTarget.value.trim()
                  ) {
                    e.preventDefault()
                    handleChatResponse(e.currentTarget.value.trim())
                    e.currentTarget.value = ""
                  }
                }}
              />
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
                selected=""
                onSelect={handleChatResponse}
                showChat={true}
                onChatSubmit={handleChatResponse}
                chatPlaceholder="Or describe your preferred tone..."
              />
            </div>
          )}

          {currentStepData?.id === "duration" && (
            <DurationGrid
              selected={formData.duration}
              onSelect={handleDurationSelect}
            />
          )}

          {/* Navigation */}
          <div className="flex flex-shrink-0 justify-between pt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mt- flex h-screen w-full justify-center">
      <div className="w-full max-w-2xl px-6">
        {/* Step Content - Only for first step (audience) */}
        {currentStepData?.id === "audience" && (
          <div className="space-y-8 text-center">
            <h1 className="text-4xl font-bold">{currentStepData?.title}</h1>

            <div className="space-y-6">
              <Textarea
                placeholder="Who is your target audience?"
                value={formData.audience}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    audience: e.target.value,
                  }))
                }
                className="min-h-[120px] resize-none px-6 py-4 text-lg"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && canProceed()) {
                    e.preventDefault()
                    handleNext()
                  }
                }}
              />

              <div className="flex justify-center">
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  size="lg"
                  className="px-8 py-3 text-lg"
                >
                  Next
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Navigation - only show back button if not first step */}
            {currentStep > 0 && (
              <div className="flex justify-start">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  size="lg"
                  className="px-6 py-3"
                >
                  <ChevronLeft className="mr-2 h-5 w-5" />
                  Back
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
