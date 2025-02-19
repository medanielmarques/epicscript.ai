import { useSentry } from "@/hooks/use-sentry"
import { useLoadingCardsStore } from "@/stores/loading-cards-store"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useRef } from "react"

export function useParagraphAnalysis(editor: Editor | null, scriptId: string) {
  const utils = api.useUtils()
  const { incrementLoading, decrementLoading } = useLoadingCardsStore()
  const { captureError, addBreadcrumb } = useSentry()

  const { mutate: analyzeScriptAndSaveCard } =
    api.cards.analyzeScriptAndSaveCard.useMutation({
      onMutate: () => {
        incrementLoading()
      },
      onSettled: () => {
        decrementLoading()
        void utils.cards.get.invalidate()
      },
      onError: (error) => {
        if (error instanceof Error) {
          captureError(error, {
            scriptId,
            action: "analyze-script-and-save-card",
            originalError: error,
          })
        }
      },
    })

  const previousParagraphRef = useRef<string>("")
  const hasContentRef = useRef(false)

  useEffect(() => {
    if (!editor) return

    const handlePaste = (event: ClipboardEvent) => {
      try {
        const clipboardText = event.clipboardData?.getData("text/plain")
        if (!clipboardText) return

        // Split the pasted text into paragraphs
        const paragraphs = clipboardText
          .split(/\n\s*\n/) // Split on empty lines
          .map((text) => text.trim())
          .filter((text) => text.length >= 150)
          .filter((text, index, self) => self.indexOf(text) === index) // Remove duplicates
          .slice(0, 10)

        if (paragraphs.length > 0) {
          addBreadcrumb("Analyzing pasted paragraphs", "analysis")
          paragraphs.forEach((text) => {
            analyzeScriptAndSaveCard({
              scriptId,
              query: text,
            })
          })
        }
      } catch (error) {
        if (error instanceof Error) {
          captureError(error, {
            scriptId,
            action: "handle-paste",
          })
        }
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.shiftKey) {
        try {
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
                addBreadcrumb("Analyzing paragraph on Enter", "analysis")
                analyzeScriptAndSaveCard({
                  scriptId,
                  query: paragraphText.trim(),
                })
              }
            }
          }, 0)
        } catch (error) {
          if (error instanceof Error) {
            captureError(error, {
              scriptId,
              action: "handle-key-down",
            })
          }
        }
      }
    }

    const handleUpdate = () => {
      try {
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
          addBreadcrumb("Analyzing paragraph on update", "analysis")
          analyzeScriptAndSaveCard({
            scriptId,
            query: previousParagraphRef.current,
          })
        }
      } catch (error) {
        if (error instanceof Error) {
          captureError(error, {
            scriptId,
            action: "handle-update",
          })
        }
      }
    }

    const editorElement = editor.view.dom
    document.addEventListener("keydown", handleKeyDown)
    editorElement.addEventListener("keydown", handleKeyDown)
    editorElement.addEventListener("paste", handlePaste)
    editor.on("update", handleUpdate)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      editorElement.removeEventListener("keydown", handleKeyDown)
      editorElement.removeEventListener("paste", handlePaste)
      editor.off("update", handleUpdate)
    }
  }, [editor, analyzeScriptAndSaveCard, scriptId, addBreadcrumb, captureError])
}
