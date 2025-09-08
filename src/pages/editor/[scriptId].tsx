import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { Header } from "@/components/editor/header"
import { MetaTags } from "@/components/meta-tags"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { api } from "@/utils/api"
import { useSession } from "@supabase/auth-helpers-react"
import { EditorContent } from "@tiptap/react"
import { useRouter } from "next/router"
import { useEffect } from "react"

export default function EditorPage() {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const session = useSession()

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

  // Exemplo de seções customizadas - na prática, isso viria de alguma fonte de dados
  const customSections = ["introduction", "development", "examples", "tips"]

  const isReadOnly = script?.userId !== session?.user.id
  const editor = useScriptEditor({
    isReadOnly,
    customSections,
    initialContent: script?.content ? undefined : undefined, // Deixa o hook gerar o conteúdo inicial
  })

  // Isso impede o usuário de dar CTRL+Z quando o script é carregado
  // Criar arquivo separado para isso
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
    isReadOnly,
  })

  const showFloatingMenu = !isReadOnly && !!script

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <MetaTags />

      <Header editor={editor} script={script} isReadOnly={isReadOnly} />

      {showFloatingMenu && <FloatingEditorMenu editor={editor} />}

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
    </div>
  )
}
