import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Editor } from "@tiptap/react"
import { useEffect, useState } from "react"

export function WordCount({ editor }: { editor: Editor | null }) {
  const [wordCount, setWordCount] = useState(0)

  useEffect(() => {
    if (!editor) return

    const updateWordCount = () => {
      const text = editor.state.doc.textContent
      const words = text.trim().split(/\s+/).filter(Boolean).length
      setWordCount(words)
    }

    // Atualiza imediatamente e também quando o editor é atualizado
    updateWordCount()
    editor.on("update", updateWordCount)

    // Força uma atualização após um pequeno delay para garantir que o conteúdo foi carregado
    const timeout = setTimeout(updateWordCount, 100)

    return () => {
      editor.off("update", updateWordCount)
      clearTimeout(timeout)
    }
  }, [editor])

  const estimatedMinutes = Math.ceil(wordCount / 135) // using 135 words per minute as average

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="text-sm text-muted-foreground"
            data-testid="word-count"
          >
            {wordCount.toLocaleString()} words
          </span>
        </TooltipTrigger>

        <TooltipContent className="p-3 leading-7">
          <p>On average, people speak 120-150 words per minute.</p>
          <b>Estimated duration: ~{estimatedMinutes} minutes</b>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
