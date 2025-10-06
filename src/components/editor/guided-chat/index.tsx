import { DurationGrid } from "@/components/editor/guided-chat/duration-grid"
import { PromptInput } from "@/components/editor/prompt-input"
import {
  AngleDetails,
  DetailAnswer,
  ScriptData,
} from "@/components/editor/types"
import { Card, CardContent } from "@/components/ui/card"
import { useUser } from "@clerk/nextjs"
import { Bot, Lightbulb, User } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"

interface GuidedModeProps {
  onComplete: (data: ScriptData) => void
  onProgressUpdate: (progress: number) => void
}

interface ChatMessage {
  id: string
  type: "user" | "bot"
  content: string
  stepId?: StepId
}

type StepId = "topic" | "followUp" | "angles" | "direction" | "duration"

const FOLLOW_UP_QUESTIONS = [
  {
    id: "follow-1",
    question:
      "Qual é o objetivo principal desse vídeo? (ex: gerar leads, educar, entreter)",
  },
  {
    id: "follow-2",
    question: "Quem precisa assistir esse vídeo para que ele seja um sucesso?",
  },
]

const DIRECTION_QUESTIONS = [
  {
    id: "direction-1",
    question:
      "Qual é a transformação ou insight mais importante que o público deve ter?",
  },
  {
    id: "direction-2",
    question:
      "Existem histórias, dados ou exemplos obrigatórios que você quer incluir?",
  },
  {
    id: "direction-3",
    question: "Como você quer que o público se sinta ao final do vídeo?",
  },
  {
    id: "direction-4",
    question: "Qual chamada para ação você quer usar no final?",
  },
]

const PROGRESS_BY_STEP: Record<StepId, number> = {
  topic: 20,
  followUp: 35,
  angles: 55,
  direction: 75,
  duration: 90,
}

function shouldAskFollowUps(topic: string) {
  const words = topic.split(/\s+/).filter(Boolean)
  return words.length <= 5 || topic.length < 30
}

function generateAngles(topic: string): AngleDetails[] {
  const normalizedTopic = topic.trim()
  const baseTopic = normalizedTopic.length > 0 ? normalizedTopic : "your topic"

  return [
    {
      id: "angle-1",
      title: `The real reason ${baseTopic} matters now`,
      concept: "Explica o contexto atual e por que esse assunto é urgente",
      idea: `Abra com um dado surpreendente e mostre o impacto direto de ${baseTopic}.`,
    },
    {
      id: "angle-2",
      title: `Behind the scenes of ${baseTopic}`,
      concept: "Mostra bastidores, processos e aprendizados reais",
      idea: `Conte a jornada por trás de ${baseTopic}, incluindo erros e viradas.`,
    },
    {
      id: "angle-3",
      title: `Step-by-step guide to ${baseTopic}`,
      concept: "Entrega um plano prático para quem quer aplicar o tema",
      idea: `Liste etapas acionáveis para dominar ${baseTopic} em pouco tempo.`,
    },
  ]
}

function createCustomAngle(topic: string, input: string): AngleDetails {
  const id = `custom-${Date.now()}`
  return {
    id,
    title: input,
    concept: "Ângulo sugerido pelo usuário",
    idea: `Construir a história de ${topic} com foco em "${input}".`,
  }
}

function AngleSuggestionList({
  options,
  onSelect,
}: {
  options: AngleDetails[]
  onSelect: (angle: AngleDetails) => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Lightbulb className="h-4 w-4" />
        <span>Escolha um ângulo ou conte outro pra gente</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {options.map((option) => (
          <Card
            key={option.id}
            className="cursor-pointer border-primary/20 transition-all hover:border-primary hover:shadow-md"
            onClick={() => onSelect(option)}
          >
            <CardContent className="space-y-3 p-4">
              <div className="text-sm font-semibold text-primary">
                {option.title}
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium">Conceito:</span> {option.concept}
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium">Ideia:</span> {option.idea}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function GuidedChat({ onComplete, onProgressUpdate }: GuidedModeProps) {
  const { user } = useUser()
  const [step, setStep] = useState<StepId>("topic")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "bot-topic",
      type: "bot",
      content: "What's your video about?",
      stepId: "topic",
    },
  ])
  const [chatInput, setChatInput] = useState("")
  const [topic, setTopic] = useState("")
  const [followUpQuestions, setFollowUpQuestions] = useState<DetailQuestion[]>(
    [],
  )
  const [followUpIndex, setFollowUpIndex] = useState(0)
  const [followUpAnswers, setFollowUpAnswers] = useState<DetailAnswer[]>([])
  const [angleOptions, setAngleOptions] = useState<AngleDetails[]>([])
  const [selectedAngle, setSelectedAngle] = useState<AngleDetails | null>(null)
  const [directionIndex, setDirectionIndex] = useState(0)
  const [directionAnswers, setDirectionAnswers] = useState<DetailAnswer[]>([])
  const [duration, setDuration] = useState(0)
  const [targetWords, setTargetWords] = useState(0)
  const [creditsUsed, setCreditsUsed] = useState(0)

  useEffect(() => {
    onProgressUpdate(PROGRESS_BY_STEP[step] ?? 0)
  }, [step, onProgressUpdate])

  const placeholderByStep: Record<StepId, string> = {
    topic: "Conte rapidamente sobre o seu vídeo...",
    followUp: "Escreva sua resposta...",
    angles: "Quer um outro ângulo? Conta pra gente...",
    direction: "Explique com o máximo de clareza...",
    duration: "",
  }

  const appendMessage = (message: ChatMessage) => {
    setChatMessages((prev) => [...prev, message])
  }

  const appendUserMessage = (content: string, currentStep: StepId) => {
    appendMessage({
      id: `user-${Date.now()}`,
      type: "user",
      content,
      stepId: currentStep,
    })
  }

  const appendBotMessage = (content: string, nextStep: StepId) => {
    appendMessage({
      id: `bot-${Date.now()}`,
      type: "bot",
      content,
      stepId: nextStep,
    })
  }

  const startAnglesStep = (currentTopic: string) => {
    const options = generateAngles(currentTopic)
    setAngleOptions(options)
    setStep("angles")
    appendBotMessage(
      "Vou sugerir alguns ângulos que podem trazer impacto para esse vídeo.",
      "angles",
    )
  }

  const startDirectionStep = (angle: AngleDetails) => {
    setSelectedAngle(angle)
    setDirectionIndex(0)
    setDirectionAnswers([])
    setStep("direction")
    appendBotMessage(
      "Fechado! Agora preciso de mais 4 detalhes para acertar na mosca.",
      "direction",
    )
    appendBotMessage(DIRECTION_QUESTIONS[0]!.question, "direction")
  }

  const handleTopicResponse = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    setChatInput("")
    setTopic(trimmed)
    appendUserMessage(trimmed, "topic")

    if (shouldAskFollowUps(trimmed)) {
      setFollowUpQuestions(FOLLOW_UP_QUESTIONS)
      setFollowUpIndex(0)
      setStep("followUp")
      appendBotMessage(
        "Me conta um pouco mais pra eu entender o contexto certinho.",
        "followUp",
      )
      appendBotMessage(FOLLOW_UP_QUESTIONS[0]!.question, "followUp")
    } else {
      startAnglesStep(trimmed)
    }
  }

  const handleFollowUpResponse = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    const question = followUpQuestions[followUpIndex]
    if (!question) return

    setChatInput("")
    appendUserMessage(trimmed, "followUp")
    setFollowUpAnswers((prev) => [
      ...prev,
      { question: question.question, answer: trimmed },
    ])

    const nextIndex = followUpIndex + 1
    if (nextIndex < followUpQuestions.length) {
      setFollowUpIndex(nextIndex)
      appendBotMessage(followUpQuestions[nextIndex]!.question, "followUp")
    } else {
      startAnglesStep(topic || trimmed)
    }
  }

  const handleCustomAngle = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    const customAngle = createCustomAngle(topic, trimmed)
    setChatInput("")
    appendUserMessage(trimmed, "angles")
    appendBotMessage("Perfeito! Vamos trabalhar nesse ângulo.", "direction")
    startDirectionStep(customAngle)
  }

  const handleDirectionResponse = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    const question = DIRECTION_QUESTIONS[directionIndex]
    if (!question) return

    setChatInput("")
    appendUserMessage(trimmed, "direction")
    setDirectionAnswers((prev) => [
      ...prev,
      { question: question.question, answer: trimmed },
    ])

    const nextIndex = directionIndex + 1
    if (nextIndex < DIRECTION_QUESTIONS.length) {
      setDirectionIndex(nextIndex)
      appendBotMessage(DIRECTION_QUESTIONS[nextIndex]!.question, "direction")
    } else {
      setStep("duration")
      appendBotMessage(
        "Show! Agora é só escolher a duração que combina com esse roteiro.",
        "duration",
      )
    }
  }

  const handleDurationSelect = (
    selectedDuration: number,
    words: number,
    credits: number,
  ) => {
    setDuration(selectedDuration)
    setTargetWords(words)
    setCreditsUsed(credits)

    appendUserMessage(`${selectedDuration} minutos`, "duration")
    onProgressUpdate(100)

    const payload: ScriptData = {
      topic,
      angle: selectedAngle,
      followUpAnswers,
      directionAnswers,
      duration: selectedDuration,
      targetWords: words,
      creditsUsed: credits,
    }

    onComplete(payload)
  }

  const handleAngleSelect = (angle: AngleDetails) => {
    appendUserMessage(`Vamos de "${angle.title}"`, "angles")
    appendBotMessage("Excelente escolha!", "direction")
    startDirectionStep(angle)
  }

  const handleChatSubmit = () => {
    const trimmed = chatInput.trim()
    if (!trimmed) return

    switch (step) {
      case "topic":
        handleTopicResponse(trimmed)
        break
      case "followUp":
        handleFollowUpResponse(trimmed)
        break
      case "angles":
        handleCustomAngle(trimmed)
        break
      case "direction":
        handleDirectionResponse(trimmed)
        break
      case "duration":
        setChatInput("")
        break
    }
  }

  const shouldShowPrompt = step !== "duration"

  return (
    <div className="mx-auto flex h-screen max-w-3xl flex-col">
      <div className="flex-shrink-0 py-6">
        <h2 className="text-center text-2xl font-semibold">
          Vamos construir esse roteiro juntos
        </h2>
      </div>
      <div className="flex flex-1 flex-col space-y-6 p-4">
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
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full ${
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
                  className={`rounded-lg px-4 py-3 text-sm leading-relaxed ${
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

          {step === "angles" && angleOptions.length > 0 && (
            <AngleSuggestionList
              options={angleOptions}
              onSelect={handleAngleSelect}
            />
          )}

          {step === "duration" && (
            <DurationGrid selected={duration} onSelect={handleDurationSelect} />
          )}
        </div>

        {shouldShowPrompt && (
          <PromptInput
            placeholder={placeholderByStep[step]}
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleChatSubmit={handleChatSubmit}
          />
        )}
      </div>
    </div>
  )
}
