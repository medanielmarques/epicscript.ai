import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { Header } from "@/components/editor/header"
import { SuggestionMenu } from "@/components/editor/suggestion-menu"
import { ResearchSidebar } from "@/components/research/research-sidebar"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useParagraphAnalysis } from "@/hooks/use-paragraph-analysis"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { useSuggestions } from "@/hooks/use-suggestions"
import { api } from "@/utils/api"
import { EditorContent } from "@tiptap/react"
import { useRouter } from "next/router"
import { useEffect } from "react"

export default function EditorPage() {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }

  const { data: script } = api.script.get.useQuery({
    id: scriptId,
  })

  const editor = useScriptEditor()
  const {
    isVisible,
    isLoading,
    position,
    handleSuggestion,
    handleAccept,
    handleTryAgain,
    suggestion,
  } = useSuggestions(editor)

  useEffect(() => {
    if (editor && script?.content) {
      editor.commands.setContent(script.content)
    }
  }, [editor, script?.content])

  useEffect(() => {
    if (!editor) return

    const handleKeyUp = (e: KeyboardEvent) => {
      // Check if we're in the editor
      // if (!(e.target instanceof HTMLElement)) return
      // if (e.target.getAttribute("contenteditable") !== "true") return

      // Check if the key is a dot
      console.log(e.key)
      if (e.key === ".") {
        setTimeout(handleSuggestion, 50)
      }
    }

    window.addEventListener("keyup", handleKeyUp)
    return () => window.removeEventListener("keyup", handleKeyUp)
  }, [editor, handleSuggestion])

  useAutoSave(editor, scriptId)
  useParagraphAnalysis(editor, scriptId)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header editor={editor} />
      <FloatingEditorMenu editor={editor} />
      <div className="flex flex-1">
        <div className="flex-1">
          <EditorContent
            editor={editor}
            data-testid="editor-content"
            className="prose mx-auto min-h-screen max-w-[800px] dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap"
          />
          {isVisible && (
            <SuggestionMenu
              suggestion={suggestion}
              isLoading={isLoading}
              onAccept={handleAccept}
              onTryAgain={handleTryAgain}
              position={position}
            />
          )}
        </div>

        <ResearchSidebar />
      </div>
    </div>
  )
}
