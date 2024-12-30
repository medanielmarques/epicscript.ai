import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
      if (e.key === "ArrowRight") {
        e.preventDefault()
        onAccept()
      } else if (e.ctrlKey && e.key === " ") {
        e.preventDefault()
        onTryAgain()
      } else if (e.key === "Escape") {
        e.preventDefault()
        onReject()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onAccept, onTryAgain, onReject])

  const menuContent = isLoading ? (
    <span className="text-sm">Generating suggestion...</span>
  ) : (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="ghost" className="h-8 px-2" onClick={onAccept}>
        Accept (→)
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="h-8 px-2"
        onClick={onTryAgain}
      >
        Try Again (Ctrl + Space)
      </Button>
      <Button size="sm" variant="ghost" className="h-8 px-2" onClick={onReject}>
        Reject (Esc)
      </Button>
    </div>
  )

  return (
    <Card
      className="absolute z-50 flex items-center gap-2 p-2"
      style={{
        top: `calc(${position.y}px + 1.5em)`,
        left: position.x,
      }}
      data-suggestion-menu="true"
    >
      {menuContent}
    </Card>
  )
}
