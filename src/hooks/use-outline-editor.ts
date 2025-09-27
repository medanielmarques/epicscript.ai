import { cn } from "@/lib/utils"
import Bold from "@tiptap/extension-bold"
import Heading from "@tiptap/extension-heading"
import Italic from "@tiptap/extension-italic"
import { Placeholder } from "@tiptap/extensions"
import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { GeistSans } from "geist/font/sans"
import { useEffect } from "react"

interface UseOutlineEditorProps {
  initialContent?: string
  onUpdate?: (content: string) => void
}

export function useOutlineEditor({
  initialContent,
  onUpdate,
}: UseOutlineEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: false,
        italic: false,
        heading: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing your script outline...",
      }),
      Bold,
      Italic,
      Heading.configure({
        levels: [1, 2, 3],
      }),
    ],
    editorProps: {
      attributes: {
        class: cn(
          GeistSans.className,
          "prose prose-lg dark:prose-invert max-w-none w-full focus:outline-none min-h-full py-4 px-4",
          "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-primary [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:first:mt-0",
          "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-primary [&_h2]:mb-3 [&_h2]:mt-5",
          "[&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-primary [&_h3]:mb-2 [&_h3]:mt-4",
          "[&_p]:text-base [&_p]:leading-relaxed [&_p]:mb-4",
        ),
      },
    },
    autofocus: true,
    editable: true,
    parseOptions: {
      preserveWhitespace: "full",
    },
    immediatelyRender: false,
  })

  // Update content when initialContent changes
  useEffect(() => {
    if (editor && initialContent && editor.getHTML() !== initialContent) {
      editor.commands.setContent(initialContent)
    }
  }, [editor, initialContent])

  // Handle content updates
  useEffect(() => {
    if (!editor || !onUpdate) return

    const handleUpdate = () => {
      const html = editor.getHTML()
      onUpdate(html)
    }

    editor.on("update", handleUpdate)
    return () => {
      editor.off("update", handleUpdate)
    }
  }, [editor, onUpdate])

  return editor
}

// Helper function to convert tagged content to HTML with headings
export function convertTagsToHeadings(content: string): string {
  if (!content) return ""

  return content
    .replace(/<hook>([\s\S]*?)<\/hook>/gi, "<h1>Hook</h1>$1")
    .replace(/<intro>([\s\S]*?)<\/intro>/gi, "<h1>Introduction</h1>$1")
    .replace(/<outline>([\s\S]*?)<\/outline>/gi, "<h1>Main Content</h1>$1")
    .replace(/<payoff>([\s\S]*?)<\/payoff>/gi, "<h1>Key Takeaway</h1>$1")
    .replace(/<conclusion>([\s\S]*?)<\/conclusion>/gi, "<h1>Conclusion</h1>$1")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(.+)$/gm, "<p>$1</p>")
    .replace(/<p><h1>/g, "<h1>")
    .replace(/<\/h1><\/p>/g, "</h1>")
    .replace(/<p><\/p>/g, "")
}

// Helper function to convert HTML back to tagged format (if needed)
export function convertHeadingsToTags(html: string): string {
  return html
    .replace(/<h1>Hook<\/h1>([\s\S]*?)(?=<h1>|$)/gi, "<hook>$1</hook>\n\n")
    .replace(
      /<h1>Introduction<\/h1>([\s\S]*?)(?=<h1>|$)/gi,
      "<intro>$1</intro>\n\n",
    )
    .replace(
      /<h1>Main Content<\/h1>([\s\S]*?)(?=<h1>|$)/gi,
      "<outline>$1</outline>\n\n",
    )
    .replace(
      /<h1>Key Takeaway<\/h1>([\s\S]*?)(?=<h1>|$)/gi,
      "<payoff>$1</payoff>\n\n",
    )
    .replace(
      /<h1>Conclusion<\/h1>([\s\S]*?)(?=<h1>|$)/gi,
      "<conclusion>$1</conclusion>\n\n",
    )
    .replace(/<\/?p>/g, "")
    .replace(/<\/?div>/g, "")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}
