import { cn } from "@/lib/utils"
import { Node, mergeAttributes } from "@tiptap/core"
import { Bold } from "@tiptap/extension-bold"
import { Italic } from "@tiptap/extension-italic"
import { Placeholder } from "@tiptap/extension-placeholder"
import { Strike } from "@tiptap/extension-strike"
import { Underline } from "@tiptap/extension-underline"
import { Extension, useEditor } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import { GeistSans } from "geist/font/sans"

export default function Tiptap() {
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
      ScriptWrapper,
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
      <hook-section>
        <p>Comece com um gancho forte...</p>
      </hook-section>
    `,
  })

  return <div>Tiptap</div>
}

function ScriptWrapper() {
  return Node.create({
    name: "script",
    group: "block",
    content: "hook outline payoff", // ordem fixa: 1 hook, 1 outline, 1 payoff
    // se quiser permitir opcionais ou múltiplas: '(hook|outline|payoff)+'
    selectable: false,
    isolating: true,
    defining: true,

    parseHTML() {
      return [{ tag: 'section[data-epicscript="script"]' }]
    },

    renderHTML({ HTMLAttributes }) {
      return [
        "section",
        mergeAttributes(HTMLAttributes, {
          "data-epicscript": "script",
          class: "space-y-4",
        }),
        0,
      ]
    },
  })
}
