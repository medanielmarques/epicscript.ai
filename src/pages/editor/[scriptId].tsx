import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { Header } from "@/components/editor/header"
import { SuggestionMenu } from "@/components/editor/suggestion-menu"
import { WordCount } from "@/components/editor/word-count"
import { MetaTags } from "@/components/meta-tags"
import { Sidebar } from "@/components/sidebar"
import { Teleprompter } from "@/components/teleprompter/teleprompter"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useParagraphAnalysis } from "@/hooks/use-paragraph-analysis"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { useSuggestions } from "@/hooks/use-suggestions"
import { api } from "@/utils/api"
import { useSession } from "@supabase/auth-helpers-react"
import { EditorContent } from "@tiptap/react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

export default function EditorPage() {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const session = useSession()

  const [isTeleprompterActive, setIsTeleprompterActive] = useState(false)
  const [isTeleprompterPlaying, setIsTeleprompterPlaying] = useState(false)

  const {
    data: script,
    isLoading: isScriptLoading,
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
  }, [script, isScriptLoading, router, scriptId, error])

  const isReadOnly = script?.userId !== session?.user.id
  const editor = useScriptEditor({ isReadOnly })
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
      const firstParagraph = script.content.content?.[0]
      const hasContent = firstParagraph?.content?.length > 0

      if (hasContent) {
        editor.chain().setMeta("addToHistory", false).clearContent().run()

        editor
          .chain()
          .setMeta("addToHistory", false)
          .insertContent(script.content)
          .run()
      }
    }
  }, [editor, script?.content])

  useAutoSave({
    editor,
    scriptId,
    isSuggestionActive: isVisible,
    isReadOnly,
  })

  useParagraphAnalysis(editor, scriptId)

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <MetaTags />
      <Header
        editor={editor}
        script={script}
        isReadOnly={isReadOnly}
        isTeleprompterActive={isTeleprompterActive}
        isTeleprompterPlaying={isTeleprompterPlaying}
        onTeleprompterToggle={() =>
          setIsTeleprompterActive(!isTeleprompterActive)
        }
      />
      {!isReadOnly && !isTeleprompterActive && (
        <FloatingEditorMenu editor={editor} />
      )}

      {/* Main container */}
      <div className="flex overflow-hidden">
        {/* Editor + Assistant container */}
        <div className="mx-auto flex w-full flex-col items-center">
          {/* Editor container */}
          <div className="overflow-y-auto scrollbar-hide">
            <div>
              {isTeleprompterActive ? (
                <Teleprompter
                  content={editor?.getText() ?? ""}
                  isPlaying={isTeleprompterPlaying}
                  setIsPlaying={setIsTeleprompterPlaying}
                />
              ) : (
                <>
                  <EditorContent
                    editor={editor}
                    data-testid="editor-content"
                    className="prose max-w-[800px] px-8 pb-32 dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap sm:px-0"
                  />

                  {!isReadOnly && isVisible && (
                    <SuggestionMenu
                      isLoading={isSuggestionsLoading}
                      onAccept={handleAccept}
                      onReject={handleReject}
                      onTryAgain={handleTryAgain}
                      position={position}
                    />
                  )}
                </>
              )}
            </div>
          </div>

          {/* ScriptAssistantBar container */}
          {/* {!isReadOnly && (
            <div className="flex h-20 w-full max-w-[800px] shrink-0 items-end justify-center pr-3">
              <ScriptAssistantBar />
            </div>
          )} */}

          {!isTeleprompterActive && (
            <div className="flex w-full max-w-[800px] items-center justify-start px-3 py-3">
              <WordCount editor={editor} />
            </div>
          )}
        </div>

        {!isTeleprompterActive && !isReadOnly && (
          <Sidebar
            initialCollapsed={Boolean(script?.isSidebarCollapsed)}
            editor={editor}
            isReadOnly={isReadOnly}
          />
        )}
      </div>
    </div>
  )
}
