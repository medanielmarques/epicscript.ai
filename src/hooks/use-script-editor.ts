import { LoadingMark } from "@/lib/tiptap-extensions/loading-mark"
import { cn } from "@/lib/utils"
import Bold from "@tiptap/extension-bold"
import Italic from "@tiptap/extension-italic"
import Strike from "@tiptap/extension-strike"
import { Placeholder } from "@tiptap/extensions"
import { Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { GeistSans } from "geist/font/sans"
import { useEffect, useMemo } from "react"

export function useScriptEditor({
  isReadOnly = false,
}: {
  isReadOnly?: boolean
  customSections?: string[]
  initialContent?: string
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
  })

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly)
      editor.setOptions({ autofocus: !isReadOnly })
    }
  }, [editor, isReadOnly])

  return editor
}
