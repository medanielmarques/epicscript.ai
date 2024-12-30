import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"

type SuggestionMenuProps = {
  isLoading: boolean
  onAccept: () => void
  onReject: () => void
  onTryAgain: () => void
  position: { x: number; y: number }
}

export function SuggestionMenu({
  isLoading,
  onAccept,
  onReject,
  onTryAgain,
  position,
}: SuggestionMenuProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        onAccept()
      } else if (e.ctrlKey && e.key === " ") {
        onTryAgain()
      } else if (e.key === "Escape") {
        onReject()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onAccept, onTryAgain, onReject])

  return (
    <Card
      className="absolute z-50 flex items-center gap-2 p-2"
      style={{ top: position.y, left: position.x }}
      data-suggestion-menu="true"
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Gerando sugestão...</span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2"
            onClick={onAccept}
          >
            Accept (Enter)
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2"
            onClick={onTryAgain}
          >
            Try Again (Ctrl + Space)
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2"
            onClick={onReject}
          >
            Reject (Esc)
          </Button>
        </div>
      )}
    </Card>
  )
}
