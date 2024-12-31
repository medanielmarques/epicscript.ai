import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useRef } from "react"

export function useAutoSave(
  editor: Editor | null,
  scriptId: string,
  isSuggestionActive: boolean,
) {
  const { mutate: updateScript } = api.script.update.useMutation()
  const lastContentRef = useRef("")

  useEffect(() => {
    if (!editor) return

    let typingTimeout: NodeJS.Timeout

    const handleUpdate = () => {
      clearTimeout(typingTimeout)
      typingTimeout = setTimeout(() => {
        // Don't save if there's an active suggestion
        if (isSuggestionActive) return

        const content = editor.getJSON()
        const contentString = JSON.stringify(content)

        // Only update if content has changed
        if (contentString === lastContentRef.current) return
        lastContentRef.current = contentString

        updateScript({ id: scriptId, content })
      }, 2000)
    }

    editor.on("update", handleUpdate)

    return () => {
      editor.off("update", handleUpdate)
      clearTimeout(typingTimeout)
    }
  }, [editor, updateScript, scriptId, isSuggestionActive])
}
