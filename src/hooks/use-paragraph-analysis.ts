import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useRef } from "react"

export function useParagraphAnalysis(editor: Editor | null, scriptId: string) {
  const utils = api.useUtils()
  const { mutate: analyzeScriptAndSaveCard } =
    api.cards.analyzeScriptAndSaveCard.useMutation({
      onSuccess: () => {
        void utils.cards.get.invalidate()
      },
    })

  const previousParagraphRef = useRef<string>("")
  const hasContentRef = useRef(false)

  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.shiftKey) {
        previousParagraphRef.current = ""
        hasContentRef.current = false

        setTimeout(() => {
          const { state } = editor
          const { doc, selection } = state
          const { from } = selection

          const before = doc.resolve(from - 1)
          const paragraph = before.nodeBefore

          if (paragraph && paragraph.type.name === "paragraph") {
            const paragraphText = paragraph.textContent

            if (
              paragraphText &&
              paragraphText.trim() &&
              paragraphText.length > 150
            ) {
              previousParagraphRef.current = paragraphText.trim()
              analyzeScriptAndSaveCard({
                scriptId,
                query: paragraphText.trim(),
              })
            }
          }
        }, 0)
      }
    }

    const handleUpdate = () => {
      const { state } = editor
      const { doc, selection } = state
      const { from } = selection

      const current = doc.resolve(from)
      const paragraph = current.parent

      // Only analyze if we're in a new paragraph and it has content
      if (
        paragraph.type.name === "paragraph" &&
        paragraph.textContent.trim() &&
        !hasContentRef.current &&
        previousParagraphRef.current
      ) {
        hasContentRef.current = true
        analyzeScriptAndSaveCard({
          scriptId,
          query: previousParagraphRef.current,
        })
      }
    }

    const editorElement = editor.view.dom
    editorElement.addEventListener("keydown", handleKeyDown)
    editor.on("update", handleUpdate)

    return () => {
      editorElement.removeEventListener("keydown", handleKeyDown)
      editor.off("update", handleUpdate)
    }
  }, [editor, analyzeScriptAndSaveCard, scriptId])
}
