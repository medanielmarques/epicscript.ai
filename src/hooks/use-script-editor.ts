import { createSectionNode } from "@/lib/tiptap-extensions/create-section-node"
import { HookSectionNode } from "@/lib/tiptap-extensions/hook-section-node"
import { OutlineSectionNode } from "@/lib/tiptap-extensions/outline-section-node"
// Para criar novos section nodes, use:
// import { createSectionNode } from "@/lib/tiptap-extensions/create-section-node"
// const MyCustomNode = createSectionNode({ sectionName: "myCustom" })
import { cn } from "@/lib/utils"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import { Placeholder } from "@tiptap/extensions"
import { Mark } from "@tiptap/react"
import { Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { GeistSans } from "geist/font/sans"
import { useEffect } from "react"

// Colocar em um arquivo separado
const LoadingMark = Mark.create({
  name: "loading",

  addAttributes() {
    return {
      class: {
        default: "opacity-50",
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

const MyCustomNode = createSectionNode({ sectionName: "myCustom" })

export function useScriptEditor({
  isReadOnly = false,
}: {
  isReadOnly?: boolean
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: false,
        italic: false,
        strike: false,
      }),
      Placeholder.configure(),
      Bold,
      Italic,
      Strike,
      LoadingMark,
      HookSectionNode,
      OutlineSectionNode,
      MyCustomNode,
    ] as Extension[],
    editorProps: {
      attributes: {
        class: cn(
          GeistSans.className,
          "prose prose-lg dark:prose-invert [&_ol]:list-decimal text-base sm:text-lg [&_ul]:list-disc w-full sm:w-[600px] md:w-[800px] max-w-[800px] mx-auto focus:outline-none min-h-screen py-6 px-2 sm:px-6",
        ),
      },
    },
    autofocus: false,
    editable: false,
    parseOptions: {
      preserveWhitespace: "full",
    },
    immediatelyRender: false,

    content: `
      <hook-section-node>
        <p>Comece com um gancho forte...</p>
      </hook-section-node>
      <outline-section-node>
        <p>Escreva o outline do seu roteiro...</p>
      </outline-section-node>
      <myCustom-section-node>
        <p>Minha seção personalizada...</p>
      </myCustom-section-node>
    `,
  })

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly)
      editor.setOptions({ autofocus: !isReadOnly })
    }
  }, [editor, isReadOnly])

  return editor
}
