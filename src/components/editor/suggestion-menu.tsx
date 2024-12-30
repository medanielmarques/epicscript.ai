import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"

type SuggestionMenuProps = {
  suggestion: string
  isLoading: boolean
  onAccept: () => void
  onTryAgain: () => void
  position: { x: number; y: number }
}

export function SuggestionMenu({
  suggestion,
  isLoading,
  onAccept,
  onTryAgain,
  position,
}: SuggestionMenuProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        onAccept()
      } else if (e.ctrlKey && e.key === " ") {
        onTryAgain()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onAccept, onTryAgain])

  if (!suggestion && !isLoading) return null

  return (
    <Card
      className="absolute z-50 w-[400px] p-4"
      style={{ top: position.y + 20, left: position.x }}
    >
      {isLoading ? (
        <div className="flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="ml-2">Gerando sugestão...</span>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{suggestion}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={onAccept}>
              Accept (Enter)
            </Button>
            <Button size="sm" variant="outline" onClick={onTryAgain}>
              Try Again (Ctrl + Space)
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
