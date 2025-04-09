"use client"

import { Button } from "@/components/ui/button"
import { Tv } from "lucide-react"

type ToggleTeleprompterButtonProps = {
  isActive: boolean
  onClick: () => void
  className?: string
}

export function ToggleTeleprompterButton({
  isActive,
  onClick,
  className,
}: ToggleTeleprompterButtonProps) {
  return (
    <Button
      variant={isActive ? "default" : "outline"}
      size="icon"
      onClick={onClick}
      className={className}
      data-testid="toggle-teleprompter-button"
    >
      <Tv className="h-4 w-4" />
    </Button>
  )
}
