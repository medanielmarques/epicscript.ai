import { HookSection } from "@/lib/tiptap-extensions/hook-section"
import { OutlineSection } from "@/lib/tiptap-extensions/outline-section"
import { cn } from "@/lib/utils"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Placeholder from "@tiptap/extension-placeholder"
import Strike from "@tiptap/extension-strike"
import Underline from "@tiptap/extension-underline"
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
      Underline,
      LoadingMark,
      HookSection,
      // OutlineSection,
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

    // content: `<section data-epicscript="hook">
    //       <p>Comece com um gancho forte...</p>
    //     </section>
    //     <section data-epicscript="outline">
    //       <p>Comece com um Outline...</p>
    //     </section>
    // `,
  })

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly)
      editor.setOptions({ autofocus: !isReadOnly })
    }
  }, [editor, isReadOnly])

  return editor
}
