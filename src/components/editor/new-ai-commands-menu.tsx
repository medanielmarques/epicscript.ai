import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  AlignLeft,
  BookOpen,
  ChevronDown,
  Expand,
  MessageSquare,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Shrink,
  Sparkles,
  Volume2,
} from "lucide-react"
import { useState } from "react"

export function NewAICommandsMenu() {
  const [isOpen, setIsOpen] = useState(true)

  const handleCommand = (command: string) => {
    console.log(`Executing command: ${command}`)
    // TODO: Implementar a lógica dos comandos AI
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="w-60 rounded-md border bg-popover p-1 py-2 shadow-lg">
        {/* Header */}
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="flex h-auto w-full items-center justify-between gap-2 px-2 py-1.5 text-sm font-semibold hover:bg-muted/50"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              AI Commands
            </div>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-1">
          {/* Seção Reescrever */}
          <div className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-muted-foreground">
            Rewrite
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("expand")}
            className="h-8 w-full justify-start pl-8"
          >
            <Expand className="mr-2 h-4 w-4" />
            Expand
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("shorten")}
            className="h-8 w-full justify-start pl-8"
          >
            <Shrink className="mr-2 h-4 w-4" />
            Shorten
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("rephrase")}
            className="h-8 w-full justify-start pl-8"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Rephrase
          </Button>

          {/* Seção Estilo */}
          <div className="mt-2 flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-muted-foreground">
            Style
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("adjust-tone")}
            className="h-8 w-full justify-start pl-8"
          >
            <Volume2 className="mr-2 h-4 w-4" />
            Adjust Tone
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("add-adverbs")}
            className="h-8 w-full justify-start pl-8"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Adverbs
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("story-bible-summary")}
            className="h-8 w-full justify-start pl-8"
          >
            <BookOpen className="mr-2 h-4 w-4" />
            Template
          </Button>

          {/* Seção Estrutura */}
          <div className="mt-2 flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-muted-foreground">
            Structure
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCommand("transform-dialogue")}
            className="h-8 w-full justify-start pl-8"
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            Transform to
          </Button>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}
