import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import Underline from "@tiptap/extension-underline"
import { Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

export function useScriptEditor(
  initialContent: string = "<p>Start writing</p>",
) {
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
    content: initialContent,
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

  return editor
}
