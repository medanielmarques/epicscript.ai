import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { Header } from "@/components/editor/header"
import { ScriptAssistantBar } from "@/components/editor/script-assistant-bar"
import { SuggestionMenu } from "@/components/editor/suggestion-menu"
import { Sidebar } from "@/components/sidebar"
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

  const {
    data: script,
    isLoading,
    error,
  } = api.script.get.useQuery(
    {
      id: scriptId,
    },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
      retry: false,
    },
  )

  useEffect(() => {
    if (error) {
      router.replace("/scripts/folder/home")
    }
  }, [script, isLoading, router, scriptId, error])

  const editor = useScriptEditor()
  const {
    isVisible,
    isLoading: isSuggestionsLoading,
    position,
    handleAccept,
    handleReject,
    handleTryAgain,
  } = useSuggestions(editor)

  useEffect(() => {
    if (editor && script?.content) {
      editor.commands.setContent(script.content)
    }
  }, [editor, script?.content])

  useAutoSave(editor, scriptId, isVisible)
  useParagraphAnalysis(editor, scriptId)

  // Don't render anything while loading or if script doesn't exist
  if (isLoading || !script) return null

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <Header editor={editor} script={script} />
      <FloatingEditorMenu editor={editor} />

      {/* Main container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor + Assistant container */}
        <div className="flex w-[95%] flex-col">
          {/* Editor container */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <div className="mx-auto flex max-w-5xl justify-center">
              <EditorContent
                editor={editor}
                data-testid="editor-content"
                className="prose pb-32 dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap"
              />

              {isVisible && (
                <SuggestionMenu
                  isLoading={isSuggestionsLoading}
                  onAccept={handleAccept}
                  onReject={handleReject}
                  onTryAgain={handleTryAgain}
                  position={position}
                />
              )}
            </div>
          </div>

          {/* Assistant container */}
          <div className="h-32 shrink-0">
            <div className="flex h-full items-center justify-center px-4">
              <ScriptAssistantBar />
            </div>
          </div>
        </div>

        <Sidebar
          initialCollapsed={Boolean(script?.isSidebarCollapsed)}
          editor={editor}
        />
      </div>
    </div>
  )
}
