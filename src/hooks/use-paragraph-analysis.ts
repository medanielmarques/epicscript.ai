import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useRef } from "react"

export function useParagraphAnalysis(editor: Editor | null, scriptId: string) {
  const utils = api.useUtils()
  const { mutate: analyzeScript } = api.scriptRouter.analyze.useMutation({
    onSuccess: () => {
      void utils.cardRouter.get.invalidate()
    },
  })

  const previousParagraphRef = useRef<string>("")

  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.shiftKey) {
        previousParagraphRef.current = ""

        setTimeout(() => {
          const { state } = editor
          const { doc, selection } = state
          const { from } = selection

          const before = doc.resolve(from - 1)
          const paragraph = before.nodeBefore

          if (paragraph && paragraph.type.name === "paragraph") {
            const paragraphText = paragraph.textContent

            if (paragraphText && paragraphText.trim()) {
              previousParagraphRef.current = paragraphText.trim()
              analyzeScript({ id: scriptId, query: paragraphText.trim() })
            }
          }
        }, 0)
      }
    }

    const editorElement = editor.view.dom
    editorElement.addEventListener("keydown", handleKeyDown)

    return () => {
      editorElement.removeEventListener("keydown", handleKeyDown)
    }
  }, [editor, analyzeScript, scriptId])
}
