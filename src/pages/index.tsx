import { FloatingFormatMenu } from "@/components/floating-formatting-menu"
import { Header } from "@/components/header"
import { ResearchSidebar } from "@/components/research-sidebar"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useParagraphAnalysis } from "@/hooks/use-paragraph-analysis"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { api } from "@/utils/api"
import { EditorContent } from "@tiptap/react"
import { useEffect } from "react"

export default function Home() {
  const SCRIPT_ID = "glcjgwpkpmtw"

  const { data: script } = api.scriptRouter.get.useQuery({
    id: SCRIPT_ID,
  })

  const editor = useScriptEditor()

  useEffect(() => {
    if (editor && script?.content) {
      editor.commands.setContent(script.content)
    }
  }, [editor, script?.content])

  useAutoSave(editor, SCRIPT_ID)
  useParagraphAnalysis(editor, SCRIPT_ID)

  return (
    <div className="flex min-h-screen flex-col">
      <Header editor={editor} />
      <FloatingFormatMenu editor={editor} />
      <div className="flex flex-1">
        <div className="flex-1">
          <EditorContent
            editor={editor}
            className="mx-auto min-h-screen max-w-[800px] focus:outline-none prose-pre:whitespace-pre-wrap"
          />
        </div>

        <ResearchSidebar editor={editor} />
      </div>
    </div>
  )
}
