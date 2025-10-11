import { cn } from "@/lib/utils"

export type ChatMessageRole = "user" | "assistant" | "bot"

export type ChatMessageProps = {
  id: string
  role: ChatMessageRole
  content: string
  className?: string
}

export function ChatMessage({ role, content, className }: ChatMessageProps) {
  const isUser = role === "user"

  return (
    <div
      className={cn(
        "flex",
        isUser ? "justify-end" : "justify-start",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-start gap-3",
          isUser ? "flex-row-reverse" : "flex-row",
        )}
      >
        <div
          className={cn(
            "rounded-lg px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-primary text-primary-foreground"
              : "text-accent-foreground",
          )}
        >
          {content}
        </div>
      </div>
    </div>
  )
}
