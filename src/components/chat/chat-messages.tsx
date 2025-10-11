import { cn } from "@/lib/utils"

import { ChatMessage, ChatMessageProps } from "./chat-message"

type ChatMessagesProps = {
  messages: ChatMessageProps[]
  className?: string
}

export function ChatMessages({ messages, className }: ChatMessagesProps) {
  return (
    <div className={cn("flex-1 space-y-4 overflow-y-auto", className)}>
      {messages.map((message) => (
        <ChatMessage key={message.id} {...message} />
      ))}
    </div>
  )
}
