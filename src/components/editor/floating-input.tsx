import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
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
} from "lucide-react"
import { useState } from "react"

type Mode = {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  placeholder: string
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

export function FloatingInput() {
  const [selectedMode, setSelectedMode] = useState<Mode>(modes[0])

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex w-full max-w-3xl -translate-x-1/2 items-center gap-2 rounded-full border bg-background px-4 py-1 shadow-lg">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium text-muted-foreground hover:bg-muted"
          >
            <div className="flex items-center gap-1.5">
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
                  // selectedMode.id === mode.id && "bg-muted",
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
        className="flex h-14 min-h-0 flex-1 resize-none items-center border-0 bg-transparent pt-4 leading-none focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base"
        placeholder={selectedMode.placeholder}
        data-testid="floating-input"
        rows={1}
      />

      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 hover:rounded-2xl"
        data-testid="mic-button"
      >
        <Mic className="h-6 w-6 text-gray-500 dark:text-gray-300" />
      </Button>
    </div>
  )
}
