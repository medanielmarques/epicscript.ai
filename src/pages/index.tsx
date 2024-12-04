import { FloatingFormatMenu } from "@/components/floating-formatting-menu"
import { Header } from "@/components/header"
import { ResearchSidebar } from "@/components/research-sidebar"
import { api } from "@/utils/api"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import Underline from "@tiptap/extension-underline"
import { EditorContent, Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect } from "react"

export default function Home() {
  const { data: script } = api.scriptRouter.get.useQuery({
    id: "glcjgwpkpmtw",
  })

  const { mutate: updateScript } = api.scriptRouter.update.useMutation()

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: false,
        italic: false,
        strike: false,
      }),
      Bold,
      Italic,
      Strike,
      Underline,
    ] as Extension[],
    content: "<p>Start writing</p>",
    editorProps: {
      attributes: {
        class:
          "prose prose-lg [&_ol]:list-decimal [&_ul]:list-disc max-w-[800px] mx-auto focus:outline-none min-h-screen px-8 py-6",
      },
    },
    autofocus: true,
    editable: true,
    parseOptions: {
      preserveWhitespace: "full",
    },
  })

  useEffect(() => {
    if (editor && script?.content) {
      editor.commands.setContent(script.content)
    }
  }, [editor, script?.content])

  useEffect(() => {
    if (!editor) return

    let typingTimeout: NodeJS.Timeout

    const handleUpdate = () => {
      clearTimeout(typingTimeout)
      typingTimeout = setTimeout(() => {
        const content = editor.getJSON()
        updateScript({ id: "glcjgwpkpmtw", content })
      }, 2000)
    }

    editor.on("update", handleUpdate)

    return () => {
      editor.off("update", handleUpdate)
      clearTimeout(typingTimeout)
    }
  }, [editor])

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
