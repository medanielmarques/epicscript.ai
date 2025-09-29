import { PromptInput } from "@/components/editor/prompt-input"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

interface QuickPickOption {
  label: string
  value: string
}

interface QuickPicksProps {
  options: QuickPickOption[]
  selected: string
  onSelect: (value: string) => void
  showChat?: boolean
  onChatSubmit?: (message: string) => void
  chatPlaceholder?: string
}

export function QuickPicks({
  options,
  selected,
  onSelect,
  showChat = false,
  onChatSubmit,
  chatPlaceholder = "Or type your own answer...",
}: QuickPicksProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [chatValue, setChatValue] = useState("")

  const handleChatSubmit = () => {
    if (chatValue.trim() && onChatSubmit) {
      onChatSubmit(chatValue.trim())
      setChatValue("")
    }
  }

  return (
    <div className="space-y-4">
      {isCollapsed ? (
        <div className="flex items-center justify-start">
          <Button
            variant="ghost"
            onClick={() => setIsCollapsed(false)}
            className="flex h-8 items-center gap-2"
          >
            <ChevronRight className="h-4 w-4" />
            Quick Picks
          </Button>
        </div>
      ) : (
        <div className="flex items-start justify-between">
          <div className="flex flex-1 flex-wrap gap-2">
            {options.map((option) => (
              <Button
                key={option.value}
                variant={selected === option.value ? "default" : "secondary"}
                onClick={() => onSelect(option.value)}
                className="h-8 transition-all"
              >
                {option.label}
              </Button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(true)}
            className="ml-2 flex-shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      )}

      {showChat && onChatSubmit && (
        <div className="relative">
          <PromptInput
            placeholder={chatPlaceholder}
            chatInput={chatValue}
            setChatInput={setChatValue}
            handleChatSubmit={handleChatSubmit}
          />
        </div>
      )}
    </div>
  )
}
