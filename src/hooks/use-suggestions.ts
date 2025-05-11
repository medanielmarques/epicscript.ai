import { useSentry } from "@/hooks/use-sentry"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useRouter } from "next/router"
import { useCallback, useEffect, useRef, useState } from "react"

export function useSuggestions(editor: Editor | null) {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [currentParagraph, setCurrentParagraph] = useState("")
  const [suggestion, setSuggestion] = useState("")
  const [originalFrom, setOriginalFrom] = useState<number | null>(null)
  const [isGeneratingScript, setIsGeneratingScript] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()
  const lastContentRef = useRef("")
  const { captureError, addBreadcrumb } = useSentry()

  const { mutate: generateSuggestion, isPending } =
    api.suggestion.generate.useMutation({
      onSuccess: (data) => {
        try {
          if (!editor || !data.suggestion) return

          // Remove the loading indicator
          editor.commands.deleteRange({
            from: originalFrom!,
            to: originalFrom! + 1,
          })

          // Insert the suggestion with a temporary class
          editor
            .chain()
            .focus()
            .insertContent(data.suggestion, {
              updateSelection: false,
            })
            .setTextSelection({
              from: originalFrom!,
              to: originalFrom! + data.suggestion.length,
            })
            .setMark("loading", { class: "text-primary/50" })
            .setTextSelection(originalFrom!)
            .run()

          setSuggestion(data.suggestion)

          // Calculate position after suggestion is inserted
          const endCoords = editor.view.coordsAtPos(
            originalFrom! + data.suggestion.length,
          )
          setPosition({ x: endCoords.left, y: endCoords.top })

          setIsVisible(true)
          addBreadcrumb("Generated suggestion", "suggestion")
        } catch (error) {
          if (error instanceof Error) {
            captureError(error, {
              scriptId,
              action: "generate-suggestion-success",
              suggestion: data.suggestion,
            })
          }
        }
      },
      onError: (error) => {
        if (error instanceof Error) {
          captureError(error, {
            scriptId,
            action: "generate-suggestion",
            originalError: error,
          })
        }
      },
    })

  const { mutate: updateScript } = api.script.update.useMutation({
    onError: (error) => {
      if (error instanceof Error) {
        captureError(error, {
          scriptId,
          action: "update-script",
          originalError: error,
        })
      }
    },
  })

  const handleSuggestion = useCallback(() => {
    if (!editor) return
    if (isVisible || isPending || isGeneratingScript) return

    const { from } = editor.state.selection
    const node = editor.state.doc.resolve(from).parent

    if (!node) return

    // Don't trigger on headings
    if (node.type.name.startsWith("heading")) return

    const paragraph = node.textContent
    setCurrentParagraph(paragraph)
    setOriginalFrom(from)

    // Insert loading indicator
    editor.chain().focus().setMark("loading").run()

    generateSuggestion({ text: paragraph })
  }, [editor, generateSuggestion, isVisible, isPending, isGeneratingScript])

  useEffect(() => {
    if (!editor) return

    const updateHandler = ({ transaction }: { transaction: any }) => {
      // Se a mudança foi causada por uma inserção/colagem de texto, não dispara a sugestão
      if (
        transaction.getMeta("paste") ||
        transaction.getMeta("uiEvent") === "paste" ||
        transaction.getMeta("input.type") === "insertText"
      ) {
        return
      }

      const { empty, from } = editor.state.selection
      if (!empty) return // Don't trigger on text selection

      const node = editor.state.doc.resolve(from).parent
      if (!node || !node.textContent.trim()) return // Don't trigger on empty paragraphs

      // Don't trigger on headings
      if (node.type.name.startsWith("heading")) return

      const currentContent = node.textContent
      const nodeStart = editor.state.doc.resolve(from).start()
      const cursorPosition = from - nodeStart

      // Only trigger if content has changed
      if (currentContent === lastContentRef.current) return
      lastContentRef.current = currentContent

      // Reject suggestion if user starts typing while suggestion is pending
      if (isPending || isVisible) {
        handleReject()
        return
      }

      // Check if cursor is at the end of a sentence or paragraph
      const isAtEndOfSentence =
        cursorPosition === currentContent.length &&
        (currentContent.endsWith(".") ||
          currentContent.endsWith("!") ||
          currentContent.endsWith("?"))
      const isNewParagraph = currentContent.length === 0

      if (!isAtEndOfSentence && !isNewParagraph) return

      // Clear previous timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Set new timeout
      timeoutRef.current = setTimeout(() => {
        handleSuggestion()
      }, 2000)
    }

    editor.on("update", updateHandler)

    // Listen for script generation events
    const handleScriptGenerated = () => {
      setIsGeneratingScript(true)
      // Reset after a delay to allow the script to be fully inserted
      setTimeout(() => {
        setIsGeneratingScript(false)
      }, 5000) // 5 seconds should be enough for the script to be inserted
    }

    window.addEventListener("scriptGenerated", handleScriptGenerated)

    return () => {
      editor.off("update", updateHandler)
      window.removeEventListener("scriptGenerated", handleScriptGenerated)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [editor, handleSuggestion])

  const handleAccept = useCallback(() => {
    try {
      if (!editor || !suggestion || originalFrom === null) return

      // Remove the styling but keep the text
      editor
        .chain()
        .focus()
        .setTextSelection({
          from: originalFrom,
          to: originalFrom + suggestion.length,
        })
        .unsetMark("loading")
        .setTextSelection(originalFrom + suggestion.length)
        .run()

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Update script content
      updateScript({
        id: scriptId,
        content: editor.getJSON() as Record<string, any>,
      })

      addBreadcrumb("Accepted suggestion", "suggestion")

      setIsVisible(false)
      setSuggestion("")
      setOriginalFrom(null)
    } catch (error) {
      if (error instanceof Error) {
        captureError(error, {
          scriptId,
          action: "accept-suggestion",
          suggestion,
        })
      }
    }
  }, [
    editor,
    suggestion,
    originalFrom,
    updateScript,
    scriptId,
    addBreadcrumb,
    captureError,
  ])

  const handleReject = useCallback(() => {
    try {
      if (!editor || !suggestion || originalFrom === null) return

      // Verifica se estamos dentro dos limites do documento
      const docLength = editor.state.doc.content.size
      if (originalFrom >= docLength) {
        setIsVisible(false)
        setSuggestion("")
        setOriginalFrom(null)
        return
      }

      // Calcula o fim seguro da seleção
      const endPosition = Math.min(originalFrom + suggestion.length, docLength)

      // Pega o texto atual do editor
      const text = editor.state.doc.textBetween(originalFrom, endPosition)

      // Se o texto encontrado for igual à sugestão, remove
      if (text === suggestion) {
        editor
          .chain()
          .focus()
          .unsetMark("loading")
          .setTextSelection({
            from: originalFrom,
            to: endPosition,
          })
          .deleteSelection()
          .run()
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      addBreadcrumb("Rejected suggestion", "suggestion")

      setIsVisible(false)
      setSuggestion("")
      setOriginalFrom(null)
    } catch (error) {
      if (error instanceof Error) {
        captureError(error, {
          scriptId,
          action: "reject-suggestion",
          suggestion,
        })
      }
    }
  }, [editor, suggestion, originalFrom, addBreadcrumb, captureError, scriptId])

  const handleTryAgain = useCallback(() => {
    try {
      if (!editor || originalFrom === null) return

      const currentPosition = originalFrom
      handleReject()
      setOriginalFrom(currentPosition)
      generateSuggestion({ text: currentParagraph })
      addBreadcrumb("Trying suggestion again", "suggestion")
    } catch (error) {
      if (error instanceof Error) {
        captureError(error, {
          scriptId,
          action: "try-again-suggestion",
          currentParagraph,
        })
      }
    }
  }, [
    currentParagraph,
    generateSuggestion,
    handleReject,
    editor,
    originalFrom,
    addBreadcrumb,
    captureError,
    scriptId,
  ])

  // Handle click outside and keyboard events
  useEffect(() => {
    if (!editor || !isVisible) return

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-suggestion-menu="true"]')) {
        handleReject()
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow ArrowRight and Ctrl+Space
      if (
        e.key === "ArrowRight" ||
        e.ctrlKey ||
        (e.ctrlKey && e.code === "Space")
      )
        return

      // Reject on any other key
      handleReject()
    }

    // Handle Enter directly on the editor element
    const editorElement = editor.view.dom
    const handleEditorKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault()
        e.stopPropagation()
        handleReject()
      }
    }

    window.addEventListener("click", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    editorElement.addEventListener("keydown", handleEditorKeyDown, true)

    return () => {
      window.removeEventListener("click", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
      editorElement.removeEventListener("keydown", handleEditorKeyDown, true)
    }
  }, [isVisible, handleReject, editor])

  return {
    isVisible,
    isLoading: isPending,
    position,
    suggestion,
    handleSuggestion,
    handleAccept,
    handleReject,
    handleTryAgain,
  }
}
