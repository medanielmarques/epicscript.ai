import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { FooterMenu } from "@/components/editor/footer-menu"
import { Header } from "@/components/editor/header"
import { MetaTags } from "@/components/meta-tags"
import { useScript } from "@/hooks/script/use-script"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { useSyncDataStyle } from "@/hooks/use-sync-data-style"
import { useSyncDataTheme } from "@/hooks/use-sync-data-theme"
import { ScriptEditorProvider } from "@/providers/script-editor-provider"
import { useUser } from "@clerk/nextjs"
import { Editor, EditorContent } from "@tiptap/react"
import { useRouter } from "next/router"
import { useEffect } from "react"

export default function FlowPage() {
  useSyncDataStyle()
  useSyncDataTheme()
  const router = useRouter()

  const { script, isScriptLoading, scriptError } = useScript(router)
  const { user } = useUser()
  const isReadOnly = script?.userId !== user?.id

  const { isFloatingMenuOpen } = useIsFloatingMenuOpen()

  const editor = useScriptEditor({
    isReadOnly,
    customSections: [],
    initialContent: script?.content,
  })

  usePreventUndo({ editor, scriptContent: script?.content })

  useEffect(() => {
    if (scriptError) {
      router.replace("/scripts/folder/home")
    }
  }, [isScriptLoading, router, scriptError])

  return (
    <ScriptEditorProvider
      isReadOnly={isReadOnly}
      editor={editor}
      scriptId={script?.id ?? ""}
    >
      <MetaTags />

      <FloatingEditorMenu />

      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <Header script={script} />

        <div className="flex overflow-hidden">
          <div className="mx-auto flex w-full flex-col items-center">
            <div className="overflow-y-auto scrollbar-hide">
              <EditorContent
                editor={editor}
                className="prose max-w-[800px] px-8 pb-32 dark:prose-invert focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-pre:whitespace-pre-wrap sm:px-0"
              />
            </div>
          </div>
        </div>

        {!isFloatingMenuOpen && <FooterMenu />}
      </div>
    </ScriptEditorProvider>
  )
}

// Isso impede o usuário de dar CTRL+Z quando o script é carregado
function usePreventUndo({
  editor,
  scriptContent,
}: {
  editor: Editor | null
  scriptContent: any
}) {
  useEffect(() => {
    if (editor && scriptContent) {
      const firstParagraph = scriptContent.content?.[0]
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
