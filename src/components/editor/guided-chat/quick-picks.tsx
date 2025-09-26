"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowUp, ChevronLeft, ChevronRight, Mic } from "lucide-react"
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
          <Input
            placeholder={chatPlaceholder}
            value={chatValue}
            onChange={(e) => setChatValue(e.target.value)}
            className="h-12 rounded-full border-input/40 bg-secondary px-6 pr-20"
            onKeyDown={(e) => {
              if (e.key === "Enter" && chatValue.trim()) {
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
              disabled={!chatValue.trim()}
              size="sm"
              className="h-8 w-8 rounded-full p-0"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
