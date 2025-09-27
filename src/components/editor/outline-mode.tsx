import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  convertHeadingsToTags,
  convertTagsToHeadings,
  useOutlineEditor,
} from "@/hooks/use-outline-editor"
import { useUser } from "@clerk/nextjs"
import { EditorContent } from "@tiptap/react"
import {
  ArrowUp,
  Bot,
  ChevronLeft,
  Clock,
  FileText,
  Mic,
  User,
  Users,
  Zap,
} from "lucide-react"
import Image from "next/image"
import { useState } from "react"

import { ScriptData } from "./script-flow"

interface OutlineModeProps {
  data: ScriptData
  onComplete: (script: string) => void
  onBack: () => void
}

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

export function OutlineMode({ data, onComplete, onBack }: OutlineModeProps) {
  const { user } = useUser()
  const [outline, setOutline] = useState(data.outline || "")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your script assistant. I can help you refine this outline before we generate the full script. What would you like to adjust?",
    },
  ])
  const [chatInput, setChatInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  const editor = useOutlineEditor({
    initialContent: convertTagsToHeadings(data.outline || ""),
    onUpdate: (content) => {
      setOutline(convertHeadingsToTags(content))
    },
  })

  const handleChatSubmit = () => {
    if (!chatInput.trim()) return

    const userMessage: ChatMessage = { role: "user", content: chatInput.trim() }
    setChatMessages((prev) => [...prev, userMessage])
    setChatInput("")

    // Simulate AI response
    setTimeout(() => {
      const assistantResponse = generateAssistantResponse(
        chatInput.trim(),
        data,
      )
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: assistantResponse },
      ])
    }, 1000)
  }

  const generateAssistantResponse = (
    userInput: string,
    scriptData: ScriptData,
  ): string => {
    const input = userInput.toLowerCase()

    if (input.includes("hook") || input.includes("opening")) {
      return `I can help you improve the hook! For a ${scriptData.tone} tone targeting ${scriptData.audience}, consider starting with a question, statistic, or story that directly relates to their pain points. Would you like me to suggest some specific hook ideas for "${scriptData.topic}"?`
    }

    if (input.includes("structure") || input.includes("flow")) {
      return `Great question about structure! For a ${scriptData.duration}-minute video, I recommend: 1) Strong hook (first 15 seconds), 2) Brief intro with promise (30 seconds), 3) Main content covering your key points (80% of video), 4) Conclusion with call-to-action. Want me to reorganize your current outline?`
    }

    if (input.includes("audience") || input.includes("target")) {
      return `To better connect with ${scriptData.audience}, consider using language they relate to, addressing their specific challenges, and providing examples relevant to their experience. Should I help you adjust the tone or examples in the outline?`
    }

    return `That's a great point! I can help you refine the outline based on your feedback. Could you be more specific about what you'd like to change? For example, do you want to adjust the hook, restructure the main points, or modify the conclusion?`
  }

  const handleGenerateScript = () => {
    setIsGenerating(true)

    // Simulate script generation
    setTimeout(() => {
      const generatedScript = generateFullScript(outline, data)
      setIsGenerating(false)
      onComplete(generatedScript)
    }, 3000)
  }

  const generateFullScript = (
    outlineText: string,
    scriptData: ScriptData,
  ): string => {
    // This would normally call your AI service
    return `[GENERATED SCRIPT - ${scriptData.targetWords} words]

${outlineText}

[This would be expanded into a full ${scriptData.duration}-minute script with detailed narration, timing cues, and complete dialogue based on the outline above.]

Script generated for: ${scriptData.audience}
Tone: ${scriptData.tone}
Duration: ${scriptData.duration} minutes
Target words: ${scriptData.targetWords}`
  }

  return (
    <div className="mx-auto flex h-screen max-w-7xl flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b bg-background px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Refine Your Outline</h1>
            <p className="text-muted-foreground">
              Work with the AI assistant to perfect your script outline
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {data.duration} min
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {data.targetWords} words
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {data.tone}
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column - Chat Assistant */}
        <div className="flex w-1/2 flex-col border-r">
          <div className="border-b px-4 py-3">
            <h2 className="text-lg font-semibold">AI Assistant</h2>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex max-w-[80%] items-start gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-full ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {message.role === "user" ? (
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
                      message.role === "user"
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

          {/* Chat Input */}
          <div className="border-t p-4">
            <div className="relative">
              <Input
                placeholder="Ask about the outline, request changes, or get suggestions..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="h-12 rounded-full border-input/40 bg-secondary px-6 pr-20"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && chatInput.trim()) {
                    e.preventDefault()
                    handleChatSubmit()
                  }
                }}
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 rounded-full p-0 hover:bg-muted"
                >
                  <Mic className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Button
                  onClick={handleChatSubmit}
                  disabled={!chatInput.trim()}
                  size="sm"
                  className="h-8 w-8 rounded-full p-0"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Outline Editor */}
        <div className="flex w-1/2 flex-col">
          <div className="border-b px-4 py-3">
            <h2 className="text-lg font-semibold">Script Outline</h2>
          </div>

          {/* TipTap Editor */}
          <div className="flex-1 overflow-y-auto">
            <EditorContent editor={editor} className="h-full" />
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-shrink-0 justify-between border-t bg-background px-6 py-4">
        <Button variant="outline" onClick={onBack}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Button
          onClick={handleGenerateScript}
          disabled={!outline.trim() || isGenerating}
          className="px-6"
        >
          {isGenerating ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              Generating...
            </>
          ) : (
            <>
              <Zap className="mr-2 h-4 w-4" />
              Generate Full Script
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
