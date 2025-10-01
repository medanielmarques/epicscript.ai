import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowUp, Mic } from "lucide-react"

export function PromptInput({
  placeholder,
  chatInput,
  setChatInput,
  handleChatSubmit,
}: {
  placeholder: string
  chatInput: string
  setChatInput: (value: string) => void
  handleChatSubmit: () => void
}) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && chatInput.trim()) {
      e.preventDefault()
      handleChatSubmit()
    }
  }

  return (
    <div className="w-full p-4">
      <div className="relative w-full">
        <Input
          placeholder={placeholder}
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          className="h-14 rounded-full border-input px-6 pr-20 shadow-md focus-visible:ring-0 focus-visible:ring-offset-0"
          onKeyDown={handleKeyDown}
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
    </div>
  )
}
