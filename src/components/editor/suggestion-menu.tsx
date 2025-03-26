import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRightIcon } from "lucide-react"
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
      <Button
        size="lg"
        variant="secondary"
        className="h-8 bg-indigo-600 px-4 text-white hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700"
        onClick={onAccept}
        data-testid="ai-commands-accept"
      >
        Accept{" "}
        <span className="ml-2">
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      </Button>

      <Button
        size="sm"
        variant="ghost"
        className="h-8 px-2"
        onClick={onTryAgain}
      >
        Try Again (Ctrl + Space)
      </Button>
    </div>
  )

  return (
    <Card
      className={`absolute z-50 flex max-w-60 items-center gap-2 overflow-x-auto p-2 sm:max-w-none ${
        position.x < 100 ? "left-0" : "left-auto"
      }`}
      style={{
        top: `calc(${position.y}px + 1.5em)`,
        // left: position.x,
        maxWidth: "min(calc(100vw - 2rem), 100%)",
      }}
      data-suggestion-menu="true"
    >
      {menuContent}
    </Card>
  )
}
