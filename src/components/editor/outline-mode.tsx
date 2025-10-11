import {
  ChatContainer,
  convertScriptMessagesToChatProps,
} from "@/components/chat"
import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { ScriptData, ScriptMessage } from "@/components/editor/types"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { EditorContent } from "@tiptap/react"
import { useEffect, useMemo, useState } from "react"

interface OutlineModeProps {
  data: ScriptData
  onMessagesUpdate: (messages: ScriptMessage[]) => void
}

export function OutlineMode({ data, onMessagesUpdate }: OutlineModeProps) {
  const editor = useScriptEditor({})

  const defaultAssistantMessage = useMemo<ScriptMessage>(
    () => ({
      id: "outline-welcome",
      role: "assistant",
      content:
        "Hi! I'm your script assistant. Let's keep building on what we've already discussed — what would you like to refine next?",
    }),
    [],
  )

  const [chatMessages, setChatMessages] = useState<ScriptMessage[]>(
    data.messages.length > 0 ? data.messages : [defaultAssistantMessage],
  )
  const [chatInput, setChatInput] = useState("")

  useEffect(() => {
    if (data.messages.length > 0) {
      setChatMessages(data.messages)
    } else {
      setChatMessages([defaultAssistantMessage])
    }
  }, [data.messages, defaultAssistantMessage])

  const handleChatSubmit = () => {
    const trimmed = chatInput.trim()
    if (!trimmed) return

    const userMessage: ScriptMessage = {
      id: `outline-user-${Date.now()}`,
      role: "user",
      content: trimmed,
    }

    setChatMessages((prev) => {
      const updated = [...prev, userMessage]
      onMessagesUpdate(updated)
      return updated
    })
    setChatInput("")
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-56px)] flex-col">
      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column - Chat Assistant */}
        <ChatContainer
          messages={convertScriptMessagesToChatProps(chatMessages)}
          chatInput={chatInput}
          setChatInput={setChatInput}
          handleChatSubmit={handleChatSubmit}
          placeholder="Ask about the outline, request changes, or get suggestions..."
          className="w-1/2 border-r border-border"
        />

        {/* Right Column - Outline Editor */}
        <div className="flex w-1/2 flex-col">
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
