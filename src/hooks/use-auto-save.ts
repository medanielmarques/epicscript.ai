import { useSentry } from "@/hooks/use-sentry"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useRef, useState } from "react"

export function useAutoSave({
  editor,
  scriptId,
  isSuggestionActive,
  isReadOnly,
}: {
  editor: Editor | null
  scriptId: string
  isSuggestionActive: boolean
  isReadOnly: boolean
}) {
  const { mutate: updateScript } = api.script.update.useMutation()
  const lastContentRef = useRef("")
  const { captureError, addBreadcrumb } = useSentry()

  const [isFirstUpdate, setIsFirstUpdate] = useState(true)

  useEffect(() => {
    if (!editor) return

    let typingTimeout: NodeJS.Timeout

    const handleUpdate = () => {
      clearTimeout(typingTimeout)
      typingTimeout = setTimeout(() => {
        try {
          if (isFirstUpdate) {
            setIsFirstUpdate(false)
            return
          }

          // Don't save if there's an active suggestion
          if (isSuggestionActive) return

          const content = editor.getJSON()
          const contentString = JSON.stringify(content)

          // Only update if content has changed
          if (contentString === lastContentRef.current) return
          lastContentRef.current = contentString

          addBreadcrumb("Auto-saving script", "auto-save")
          if (!isReadOnly) {
            updateScript(
              { id: scriptId, content },
              {
                onError: (error) => {
                  if (error instanceof Error) {
                    captureError(error, {
                      scriptId,
                      contentLength: contentString.length,
                      originalError: error,
                    })
                  }
                },
              },
            )
          }
        } catch (error) {
          if (error instanceof Error) {
            captureError(error, {
              scriptId,
              action: "auto-save",
            })
          }
        }
      }, 2000)
    }

    editor.on("update", handleUpdate)

    return () => {
      editor.off("update", handleUpdate)
      clearTimeout(typingTimeout)
    }
  }, [editor, updateScript, scriptId, isSuggestionActive, isFirstUpdate])
}
