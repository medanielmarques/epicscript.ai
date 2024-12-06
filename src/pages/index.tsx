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
import { useEffect, useRef } from "react"

export default function Home() {
  const { data: script } = api.scriptRouter.get.useQuery({
    id: "glcjgwpkpmtw",
  })

  const { mutate: updateScript } = api.scriptRouter.update.useMutation()

  const { mutate: analyzeScript } = api.scriptRouter.analyze.useMutation({
    onSuccess: () => {
      // Refetch cards after successful analysis
      void utils.cardRouter.get.invalidate()
    },
  })

  const utils = api.useContext()
  const previousParagraphRef = useRef<string>("")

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

  // Auto-save useEffect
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
  }, [editor, updateScript])

  // Paragraph analysis useEffect
  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.shiftKey) {
        // Reset the previous paragraph reference when Enter is pressed
        previousParagraphRef.current = ""

        setTimeout(() => {
          const { state } = editor
          const { doc, selection } = state
          const { from } = selection

          const before = doc.resolve(from - 1)
          const paragraph = before.nodeBefore

          if (paragraph && paragraph.type.name === "paragraph") {
            const paragraphText = paragraph.textContent

            if (paragraphText && paragraphText.trim()) {
              previousParagraphRef.current = paragraphText.trim()
              analyzeScript({ id: "glcjgwpkpmtw", query: paragraphText.trim() })
            }
          }
        }, 0)
      }
    }

    const editorElement = editor.view.dom
    editorElement.addEventListener("keydown", handleKeyDown)

    return () => {
      editorElement.removeEventListener("keydown", handleKeyDown)
    }
  }, [editor, analyzeScript])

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
