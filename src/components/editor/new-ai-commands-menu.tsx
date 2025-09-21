import { Button } from "@/components/ui/button"
import {
  AlignLeft,
  BookOpen,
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

export function NewAICommandsMenu() {
  const handleCommand = (command: string) => {
    console.log(`Executing command: ${command}`)
    // TODO: Implementar a lógica dos comandos AI
  }

  return (
    <div className="w-72 rounded-md border bg-popover p-1 py-2 shadow-lg">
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
        Story Bible Summarys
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
        Transform to Dialogue
      </Button>
    </div>
  )
}
