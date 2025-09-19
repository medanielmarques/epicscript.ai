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
    <div className="w-56 rounded-md border bg-popover p-1 shadow-lg">
      {/* Header */}
      <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold">
        <Sparkles className="h-4 w-4" />
        AI Comandos
      </div>

      {/* Seção Reescrever */}
      <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-muted-foreground">
        <RotateCcw className="h-4 w-4" />
        Reescrever
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("expand")}
        className="h-8 w-full justify-start pl-8"
      >
        <Expand className="mr-2 h-4 w-4" />
        Expandir
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("shorten")}
        className="h-8 w-full justify-start pl-8"
      >
        <Shrink className="mr-2 h-4 w-4" />
        Encurtar
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("rephrase")}
        className="h-8 w-full justify-start pl-8"
      >
        <RefreshCw className="mr-2 h-4 w-4" />
        Reformular
      </Button>

      {/* Seção Estilo */}
      <div className="mt-2 flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-muted-foreground">
        <Palette className="h-4 w-4" />
        Estilo
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("adjust-tone")}
        className="h-8 w-full justify-start pl-8"
      >
        <Volume2 className="mr-2 h-4 w-4" />
        Ajustar Tom
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("add-adverbs")}
        className="h-8 w-full justify-start pl-8"
      >
        <Plus className="mr-2 h-4 w-4" />
        Adicionar Advérbios
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("story-bible-summary")}
        className="h-8 w-full justify-start pl-8"
      >
        <BookOpen className="mr-2 h-4 w-4" />
        Story Bible Summary
      </Button>

      {/* Seção Estrutura */}
      <div className="mt-2 flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-muted-foreground">
        <AlignLeft className="h-4 w-4" />
        Estrutura
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCommand("transform-dialogue")}
        className="h-8 w-full justify-start pl-8"
      >
        <MessageSquare className="mr-2 h-4 w-4" />
        Transformar em Diálogo
      </Button>
    </div>
  )
}
