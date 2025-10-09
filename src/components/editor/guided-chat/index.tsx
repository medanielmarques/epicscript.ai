import { PromptInput } from "@/components/editor/prompt-input"
import {
  AngleDetails,
  ScriptData,
  ScriptMessage,
} from "@/components/editor/types"
import { Card, CardContent } from "@/components/ui/card"
import { useUser } from "@clerk/nextjs"
import { Lightbulb } from "lucide-react"
import { nanoid } from "nanoid"
import { useEffect, useRef, useState } from "react"

interface GuidedModeProps {
  onComplete: (data: ScriptData) => void
  onProgressUpdate: (progress: number) => void
  initialData?: ScriptData
}

interface ChatMessage {
  id: string
  type: "user" | "bot"
  content: string
  stepId?: StepId
}

type StepId = "topic" | "context" | "angles" | "direction"

const PROGRESS_BY_STEP: Record<StepId, number> = {
  topic: 20,
  context: 35,
  angles: 55,
  direction: 75,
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

function convertScriptMessagesToChatMessages(
  messages: ScriptMessage[],
): ChatMessage[] {
  return messages.map((msg) => ({
    id: msg.id,
    type: msg.role === "assistant" ? ("bot" as const) : ("user" as const),
    content: msg.content,
    stepId: undefined,
  }))
}

export function GuidedChat({
  onComplete,
  onProgressUpdate,
  initialData,
}: GuidedModeProps) {
  const { user } = useUser()
  const isRestoring = !!initialData

  const [step, setStep] = useState<StepId>("topic")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    isRestoring
      ? convertScriptMessagesToChatMessages(initialData.messages)
      : [
          {
            id: "bot-topic",
            type: "bot",
            content: "What's your video about?",
            stepId: "topic",
          },
        ],
  )
  const [sessionMessages, setSessionMessages] = useState<ScriptMessage[]>(
    isRestoring
      ? initialData.messages
      : [
          {
            id: "session-bot-topic",
            role: "assistant",
            content: "What's your video about?",
          },
        ],
  )
  const [chatInput, setChatInput] = useState("")
  const [topic, setTopic] = useState(initialData?.topic ?? "")
  const [angleOptions, setAngleOptions] = useState<AngleDetails[]>([])
  const [selectedAngle, setSelectedAngle] = useState<AngleDetails | null>(
    initialData?.angle ?? null,
  )
  const contextRequestedRef = useRef(false)
  const directionPromptSentRef = useRef(false)
  const [duration, setDuration] = useState(initialData?.duration ?? 0)
  const [targetWords, setTargetWords] = useState(initialData?.targetWords ?? 0)
  const [creditsUsed, setCreditsUsed] = useState(initialData?.creditsUsed ?? 0)

  useEffect(() => {
    onProgressUpdate(PROGRESS_BY_STEP[step] ?? 0)
  }, [step, onProgressUpdate])

  useEffect(() => {
    if (isRestoring) {
      const editMessage: ChatMessage = {
        id: nanoid(),
        type: "bot",
        content: "What would you like to change?",
        stepId: "direction",
      }

      setChatMessages((prev) => [...prev, editMessage])
      setSessionMessages((prev) => [
        ...prev,
        {
          id: `session-${editMessage.id}`,
          role: "assistant",
          content: editMessage.content,
        },
      ])

      setStep("direction")
    }
  }, [isRestoring])

  const placeholderByStep: Record<StepId, string> = {
    topic: "Conte rapidamente sobre o seu vídeo...",
    context: "Dá mais detalhes pra gente entender o contexto...",
    angles: "Quer um outro ângulo? Conta pra gente...",
    direction: "Responda as 4 perguntas em uma mensagem...",
  }

  const appendMessage = (message: ChatMessage) => {
    setChatMessages((prev) => [...prev, message])
    setSessionMessages((prev) => [
      ...prev,
      {
        id: `session-${message.id}`,
        role: message.type === "bot" ? "assistant" : "user",
        content: message.content,
      },
    ])
  }

  const appendUserMessage = (content: string, currentStep: StepId) => {
    appendMessage({
      id: nanoid(),
      type: "user",
      content,
      stepId: currentStep,
    })
  }

  const appendBotMessage = (content: string, nextStep: StepId) => {
    appendMessage({
      id: nanoid(),
      type: "bot",
      content,
      stepId: nextStep,
    })
  }

  const replaceLastBotMessage = (stepId: StepId, content: string) => {
    setChatMessages((prev) => {
      const updated = [...prev]
      for (let i = updated.length - 1; i >= 0; i--) {
        const message = updated[i]
        if (message?.type === "bot") {
          updated[i] = { ...message, content, stepId }
          return updated
        }
      }
      return [
        ...updated,
        {
          id: nanoid(),
          type: "bot",
          content,
          stepId,
        },
      ]
    })

    setSessionMessages((prev) => {
      const updated = [...prev]
      for (let i = updated.length - 1; i >= 0; i--) {
        const message = updated[i]
        if (message?.role === "assistant") {
          updated[i] = { ...message, content }
          return updated
        }
      }

      return [
        ...updated,
        {
          id: `session-${Date.now()}`,
          role: "assistant",
          content,
        },
      ]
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
    setStep("direction")
    if (!directionPromptSentRef.current) {
      appendBotMessage(
        "Fechado! Agora preciso de 4 respostas em uma mensagem só: 1) objetivo do vídeo, 2) quem precisa assistir, 3) qual transformação ou insight precisa acontecer, 4) CTA desejado.",
        "direction",
      )
      directionPromptSentRef.current = true
    }
  }

  const handleTopicResponse = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    setChatInput("")
    setTopic(trimmed)
    appendUserMessage(trimmed, "topic")

    if (shouldAskFollowUps(trimmed) && !contextRequestedRef.current) {
      appendBotMessage(
        "Me dá mais detalhes pra eu entender melhor? Pode mandar tudo em uma mensagem só.",
        "context",
      )
      contextRequestedRef.current = true
      setStep("context")
    } else {
      startAnglesStep(trimmed)
    }
  }

  const handleContextResponse = (response: string) => {
    const trimmed = response.trim()
    if (!trimmed) return

    setChatInput("")
    appendUserMessage(trimmed, "context")
    appendBotMessage("Boa! Já consigo imaginar umas possibilidades.", "angles")
    startAnglesStep(topic || trimmed)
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

    setChatInput("")
    appendUserMessage(trimmed, "direction")
    onProgressUpdate(100)

    const payload: ScriptData = {
      topic,
      angle: selectedAngle,
      messages: [
        ...sessionMessages,
        {
          id: nanoid(),
          role: "user",
          content: trimmed,
        },
      ],
      duration,
      targetWords,
      creditsUsed,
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
      case "context":
        handleContextResponse(trimmed)
        break
      case "angles":
        handleCustomAngle(trimmed)
        break
      case "direction":
        handleDirectionResponse(trimmed)
        break
    }
  }

  const shouldShowPrompt = true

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
