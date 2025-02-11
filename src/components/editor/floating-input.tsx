import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Mic } from "lucide-react"
import { useState } from "react"

export function FloatingInput() {
  const [mode, setMode] = useState<"ask" | "write">("ask")

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex w-full max-w-[600px] -translate-x-1/2 items-center gap-2 rounded-full border bg-background px-4 py-1 shadow-lg">
      <div className="flex items-center gap-2">
        <Switch
          checked={mode === "write"}
          onCheckedChange={(checked) => setMode(checked ? "write" : "ask")}
          className="data-[state=checked]:bg-primary"
          data-testid="mode-toggle"
        />
        <span className="text-xs font-medium text-muted-foreground">
          {mode === "ask" ? "Ask" : "Write"}
        </span>
      </div>

      <Textarea
        className="flex h-14 min-h-0 flex-1 resize-none items-center border-0 bg-transparent pt-4 leading-none focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base"
        placeholder={
          mode === "ask"
            ? "Ask something about the script"
            : "Write what you want to add"
        }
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
