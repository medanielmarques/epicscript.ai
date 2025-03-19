import { Mark } from "@tiptap/core"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import Underline from "@tiptap/extension-underline"
import { Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect } from "react"

const LoadingMark = Mark.create({
  name: "loading",

  addAttributes() {
    return {
      class: {
        default: "animate-pulse opacity-50",
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: "span.loading",
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", { class: HTMLAttributes.class }, 0]
  },
})

export function useScriptEditor({
  initialContent = "<p>Start writing</p>",
  isReadOnly = false,
  isScriptLoading = true,
}: {
  initialContent?: string
  isReadOnly?: boolean
  isScriptLoading?: boolean
}) {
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
      LoadingMark,
    ] as Extension[],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "prose prose-lg dark:prose-invert [&_ol]:list-decimal [&_ul]:list-disc max-w-[800px] w-[800px] mx-auto focus:outline-none min-h-screen py-6",
      },
    },
    autofocus: false,
    editable: false,
    parseOptions: {
      preserveWhitespace: "full",
    },
    immediatelyRender: false,
  })

  // Atualiza a propriedade editable do editor quando isEditable mudar
  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly)
      editor.setOptions({ autofocus: !isReadOnly })
    }
  }, [editor, isReadOnly])

  return editor
}
