import { PromptInput } from "@/components/editor/prompt-input"
import { cn } from "@/lib/utils"
import { ReactNode } from "react"

import { ChatMessageProps } from "./chat-message"
import { ChatMessages } from "./chat-messages"

type ChatContainerProps = {
  messages: ChatMessageProps[]
  chatInput: string
  setChatInput: (value: string) => void
  handleChatSubmit: () => void
  placeholder?: string
  className?: string
  children?: ReactNode
}

export function ChatContainer({
  messages,
  chatInput,
  setChatInput,
  handleChatSubmit,
  placeholder = "Type your message...",
  className,
  children,
}: ChatContainerProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <ChatMessages messages={messages} className="p-4" />

      {children}

      <PromptInput
        placeholder={placeholder}
        chatInput={chatInput}
        setChatInput={setChatInput}
        handleChatSubmit={handleChatSubmit}
      />
    </div>
  )
}
