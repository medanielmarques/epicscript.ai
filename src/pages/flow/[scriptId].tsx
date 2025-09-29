import { AppSidebar } from "@/components/editor/app-sidebar"
import { FloatingEditorMenu } from "@/components/editor/floating-editor-menu"
import { FooterMenu } from "@/components/editor/footer-menu"
import { Header } from "@/components/editor/header"
import { ScriptFlow } from "@/components/editor/script-flow"
import { MetaTags } from "@/components/meta-tags"
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { usePreventUndo } from "@/hooks/script/use-prevent-undo"
import { useScript } from "@/hooks/script/use-script"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { useSyncDataStyle } from "@/hooks/use-sync-data-style"
import { useSyncDataTheme } from "@/hooks/use-sync-data-theme"
import { ScriptEditorProvider } from "@/providers/script-editor-provider"
import { useUser } from "@clerk/nextjs"
import { Editor, EditorContent } from "@tiptap/react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

type AppMode =
  | "guided"
  | "summary"
  | "confirmation"
  | "generating"
  | "outline"
  | "writing"

export default function FlowPage() {
  useSyncDataStyle()
  useSyncDataTheme()
  const router = useRouter()

  const [mode, setMode] = useState<AppMode>("guided")
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1)

  const { script, isScriptLoading, scriptError } = useScript(router)
  const { user } = useUser()
  const isReadOnly = script?.userId !== user?.id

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

      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex h-screen flex-col bg-background">
            <div className="sticky top-0 z-50">
              <Header script={script} />
            </div>
            <SidebarTrigger className="-ml-1" />

            <div className="mx-auto flex w-full flex-col justify-end overflow-y-auto scrollbar-hide max-sm:justify-center sm:min-h-[42svh]">
              <ScriptFlow onComplete={() => {}} />

              {/* <ScriptEditorContent editor={editor} /> */}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ScriptEditorProvider>
  )
}

function ScriptEditorContent({ editor }: { editor: Editor | null }) {
  const { isFloatingMenuOpen } = useIsFloatingMenuOpen()

  return (
    <>
      <FloatingEditorMenu />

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
    </>
  )
}
