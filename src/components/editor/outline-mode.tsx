import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  ArrowUp,
  ChevronLeft,
  Clock,
  FileText,
  Mic,
  Users,
  Zap,
} from "lucide-react"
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
    <div className="mx-auto w-full max-w-7xl p-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Chat Assistant */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold">Refine Your Outline</h1>
            <p className="text-muted-foreground">
              Work with the AI assistant to perfect your script outline
            </p>
          </div>

          {/* Script Info */}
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

          {/* Chat Messages */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="text-lg">AI Assistant</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-96 space-y-4 overflow-y-auto">
                {chatMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 text-sm ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Chat Input */}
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
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Outline Editor */}
        <div className="space-y-6">
          {/* Outline Editor */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="text-lg">Script Outline</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={outline}
                onChange={(e) => setOutline(e.target.value)}
                placeholder="Your script outline will appear here..."
                className="min-h-[400px] resize-none font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-between">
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
      </div>
    </div>
  )
}
