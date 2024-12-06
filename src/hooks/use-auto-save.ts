import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect } from "react"

export function useAutoSave(editor: Editor | null, scriptId: string) {
  const { mutate: updateScript } = api.scriptRouter.update.useMutation()

  useEffect(() => {
    if (!editor) return

    let typingTimeout: NodeJS.Timeout

    const handleUpdate = () => {
      clearTimeout(typingTimeout)
      typingTimeout = setTimeout(() => {
        const content = editor.getJSON()
        updateScript({ id: scriptId, content })
      }, 2000)
    }

    editor.on("update", handleUpdate)

    return () => {
      editor.off("update", handleUpdate)
      clearTimeout(typingTimeout)
    }
  }, [editor, updateScript, scriptId])
}
