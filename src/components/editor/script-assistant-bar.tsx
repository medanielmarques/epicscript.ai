import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  Bot,
  Check,
  ChevronDown,
  Mic,
  Pencil,
  Search,
  Sparkles,
  Type,
  X,
} from "lucide-react"
import { useState } from "react"

type Mode = {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  placeholder: string
}

type Message = {
  id: string
  content: string
  role: "user" | "assistant"
}

const modes: Mode[] = [
  {
    id: "research",
    name: "Research",
    description: "Research about a specific topic",
    icon: <Search className="h-4 w-4" />,
    placeholder: "Research about a topic for your script...",
  },
  {
    id: "ask",
    name: "Ask",
    description: "Ask questions about your script",
    icon: <Bot className="h-4 w-4" />,
    placeholder: "Ask anything about your script...",
  },
  {
    id: "continue",
    name: "Continue",
    description: "Continue writing your script",
    icon: <Type className="h-4 w-4" />,
    placeholder: "Continue writing from here...",
  },
  {
    id: "improve",
    name: "Improve",
    description: "Improve a section of your script",
    icon: <Sparkles className="h-4 w-4" />,
    placeholder: "Describe how you want to improve the script...",
  },
  {
    id: "rewrite",
    name: "Rewrite",
    description: "Rewrite a section of your script",
    icon: <Pencil className="h-4 w-4" />,
    placeholder: "Describe how you want to rewrite the section...",
  },
]

export function ScriptAssistantBar() {
  const [selectedMode, setSelectedMode] = useState<Mode>({
    id: "research",
    name: "Research",
    description: "Research about a specific topic",
    icon: <Search className="h-4 w-4" />,
    placeholder: "Research about a topic for your script...",
  })
  const [messages, setMessages] = useState<Message[]>([])
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="w-full max-w-3xl">
      {/* Chat Area */}
      {messages.length > 0 && (
        <div className="mb-2 h-[calc(100%-60px)] overflow-auto rounded-lg border bg-background p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Chat</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setMessages([])}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex items-start gap-2 rounded-lg p-2",
                    message.role === "assistant" && "bg-muted",
                  )}
                >
                  {message.role === "assistant" ? (
                    <Bot className="mt-1 h-4 w-4 text-sky-500" />
                  ) : (
                    <div className="mt-1 h-4 w-4 rounded-full bg-sky-500" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm">{message.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Input Bar */}
      <div className="flex w-full items-center gap-2 rounded-full border bg-background px-4 py-1">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="flex h-10 items-center gap-2 rounded-full border text-sm font-medium text-muted-foreground hover:bg-muted"
            >
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                {selectedMode.icon}
                {selectedMode.name}
              </div>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </PopoverTrigger>

          <PopoverContent
            className="w-[280px] p-2"
            align="start"
            side="top"
            sideOffset={20}
          >
            <div className="flex flex-col gap-1">
              {modes.map((mode) => (
                <Button
                  key={mode.id}
                  variant="ghost"
                  className={cn(
                    "flex h-auto items-center justify-between gap-2 px-2 py-1.5 text-left",
                  )}
                  onClick={() => setSelectedMode(mode)}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        selectedMode.id === mode.id && "text-sky-500",
                      )}
                    >
                      {mode.icon}
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={cn(
                          "text-sm font-medium leading-none",
                          selectedMode.id === mode.id && "text-sky-500",
                        )}
                      >
                        {mode.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {mode.description}
                      </span>
                    </div>
                  </div>
                  {selectedMode.id === mode.id && (
                    <Check className="h-4 w-4 shrink-0 text-sky-500" />
                  )}
                </Button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Textarea
          className="flex h-14 min-h-0 flex-1 resize-none items-center border-0 bg-transparent pt-4 leading-none scrollbar-hide focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base"
          placeholder={selectedMode.placeholder}
          data-testid="floating-input"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              // Simulate adding a message
              setMessages([
                ...messages,
                {
                  id: Math.random().toString(),
                  content: e.currentTarget.value,
                  role: "user",
                },
                {
                  id: Math.random().toString(),
                  content: "This is a simulated response from the assistant.",
                  role: "assistant",
                },
              ])
              e.currentTarget.value = ""
            }
          }}
        />

        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0 cursor-not-allowed rounded-2xl"
                data-testid="mic-button"
              >
                <Mic className="h-6 w-6 text-gray-300 dark:text-gray-500" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Coming soon</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}
