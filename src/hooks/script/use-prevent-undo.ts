import { Editor } from "@tiptap/react"
import { useEffect } from "react"

// Isso impede o usuário de dar CTRL+Z quando o script é carregado
export function usePreventUndo({
  editor,
  scriptContent,
}: {
  editor: Editor | null
  scriptContent: Record<string, any>
}) {
  useEffect(() => {
    if (editor && scriptContent) {
      const firstParagraph = scriptContent.content?.[0] as Record<string, any>
      const hasContent = firstParagraph?.content?.length > 0

      if (hasContent) {
        editor.chain().setMeta("addToHistory", false).clearContent().run()

        editor
          .chain()
          .setMeta("addToHistory", false)
          .insertContent(scriptContent)
          .run()
      }
    }
  }, [editor, scriptContent])
}
