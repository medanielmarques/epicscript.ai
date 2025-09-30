import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { PromptInput } from "@/components/editor/prompt-input"
import { ScriptData } from "@/components/editor/script-flow"
import { Button } from "@/components/ui/button"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { useUser } from "@clerk/nextjs"
import { EditorContent } from "@tiptap/react"
import { Bot, User, Zap } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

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

  const editor = useScriptEditor({})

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
    <div className="mx-auto flex h-[calc(100vh-56px)] flex-col">
      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column - Chat Assistant */}
        <div className="flex w-1/2 flex-col border-r border-border">
          {/* Chat Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex w-full items-start gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full ${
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
                    className={`max-w-[85%] rounded-lg px-4 py-2 ${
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

          <PromptInput
            placeholder="Ask about the outline, request changes, or get suggestions..."
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleChatSubmit={handleChatSubmit}
          />
        </div>

        {/* Right Column - Outline Editor */}
        <div className="flex w-1/2 flex-col">
          <Button
            onClick={handleGenerateScript}
            disabled={!outline.trim() || isGenerating}
            className="max-w-fit px-6"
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

          <FloatingEditorMenu />

          {/* TipTap Editor */}
          <div className="flex-1 overflow-y-auto">
            <EditorContent
              editor={editor}
              className="prose max-w-[800px] px-8 pb-32 dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap sm:px-0"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
