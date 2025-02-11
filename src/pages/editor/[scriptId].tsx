import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { FloatingInput } from "@/components/editor/floating-input"
import { Header } from "@/components/editor/header"
import { SuggestionMenu } from "@/components/editor/suggestion-menu"
import { ResearchSidebar } from "@/components/research/research-sidebar"
import { ScriptContextSidebar } from "@/components/script/script-context-sidebar"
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
      retry: false, // Não tentar novamente em caso de erro
    },
  )

  useEffect(() => {
    if (error) {
      console.log("Redirecting to home because script not found")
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
    <div className="flex min-h-screen flex-col bg-background">
      <Header editor={editor} script={script} />
      <FloatingEditorMenu editor={editor} />
      <div className="flex flex-1">
        <ScriptContextSidebar
          editor={editor}
          isLeftSidebarCollapsed={script?.isLeftSidebarCollapsed ?? false}
        />

        <div className="flex-1">
          <EditorContent
            editor={editor}
            data-testid="editor-content"
            className="prose mx-auto min-h-screen max-w-[800px] dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap"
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

        <ResearchSidebar
          isRightSidebarCollapsed={script?.isRightSidebarCollapsed ?? false}
        />
      </div>
      <FloatingInput />
    </div>
  )
}
