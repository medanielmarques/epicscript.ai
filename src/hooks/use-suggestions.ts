import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useCallback, useState } from "react"

export function useSuggestions(editor: Editor | null) {
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [currentParagraph, setCurrentParagraph] = useState("")
  const [suggestion, setSuggestion] = useState("")

  const { mutate: generateSuggestion, isPending } =
    api.suggestion.generate.useMutation({
      onSuccess: (data) => {
        if (!editor || !data.suggestion) return
        setSuggestion(data.suggestion)
        setIsVisible(true)
      },
    })

  const handleSuggestion = useCallback(() => {
    console.log("handleSuggestion")
    if (!editor) return

    const { from } = editor.state.selection
    const node = editor.state.doc.resolve(from).parent
    const coords = editor.view.coordsAtPos(from)

    console.log("node", node)
    if (!node) return

    const paragraph = node.textContent
    console.log("paragraph", paragraph)
    setCurrentParagraph(paragraph)
    setPosition({ x: coords.left, y: coords.top })
    generateSuggestion({ text: paragraph })
  }, [editor, generateSuggestion])

  const handleAccept = useCallback(() => {
    if (!editor || !suggestion) return
    editor.commands.insertContent(suggestion)
    setIsVisible(false)
    setSuggestion("")
  }, [editor, suggestion])

  const handleTryAgain = useCallback(() => {
    generateSuggestion({ text: currentParagraph })
  }, [currentParagraph, generateSuggestion])

  return {
    isVisible,
    isLoading: isPending,
    position,
    suggestion,
    handleSuggestion,
    handleAccept,
    handleTryAgain,
  }
}
