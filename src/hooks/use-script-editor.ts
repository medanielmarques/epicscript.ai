import {
  combineAndDeduplicateSections,
  createDynamicSectionsExtensions,
  generateSectionHTML,
} from "@/lib/tiptap-extensions/dynamic-section-factory"
import { cn } from "@/lib/utils"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import { Placeholder } from "@tiptap/extensions"
import { Mark } from "@tiptap/react"
import { Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { GeistSans } from "geist/font/sans"
import { useEffect, useMemo } from "react"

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
  customSections = [],
  initialContent,
}: {
  isReadOnly?: boolean
  customSections?: string[]
  initialContent?: string
}) {
  // Combina seções padrão com seções customizadas
  const allSections = useMemo(() => {
    return combineAndDeduplicateSections(customSections)
  }, [customSections])

  // Gera as extensões dinamicamente
  const sectionExtensions = useMemo(() => {
    return createDynamicSectionsExtensions(allSections)
  }, [allSections])

  // Gera o conteúdo inicial das seções
  const defaultContent = useMemo(() => {
    if (initialContent) return initialContent

    const sectionsHTML = allSections
      .map((sectionName) =>
        generateSectionHTML(
          sectionName,
          sectionName === "hook"
            ? "Comece com um gancho forte..."
            : sectionName === "conclusion"
              ? "Conclua o seu roteiro..."
              : `Digite o conteúdo da seção ${sectionName}...`,
        ),
      )
      .join("\n      ")

    return `${sectionsHTML}`
  }, [allSections, initialContent])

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
      ...sectionExtensions,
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
    content: defaultContent,
  })

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly)
      editor.setOptions({ autofocus: !isReadOnly })
    }
  }, [editor, isReadOnly])

  return editor
}
