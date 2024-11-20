import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import Underline from "@tiptap/extension-underline"
import { type Editor, EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  Bold,
  Italic,
  Loader2,
  Minus,
  Search,
  Underline as UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

type AISearchResult = {
  content: string
  loading: boolean
}

type FloatingMenuPosition = {
  x: number
  y: number
  show: boolean
}

export default function Home() {
  return <ScriptEditor />
}

// Custom hook to manage the floating formatting menu
function useFloatingMenu(editor: ReturnType<typeof useEditor>) {
  const [menuPosition, setMenuPosition] = useState<FloatingMenuPosition>({
    x: 0,
    y: 0,
    show: false,
  })

  useEffect(() => {
    function updateMenu() {
      if (!editor) return

      const selection = window.getSelection()
      if (!selection || selection.isCollapsed) {
        setMenuPosition((prev) => ({ ...prev, show: false }))
        return
      }

      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()

      setMenuPosition({
        x: rect.left + window.scrollX + rect.width / 2,
        y: rect.top + window.scrollY - 10,
        show: true,
      })
    }

    editor?.on("selectionUpdate", updateMenu)
    return () => {
      editor?.off("selectionUpdate", updateMenu)
    }
  }, [editor])

  return menuPosition
}

// Custom hook to handle AI search functionality
function useAISearch(editor: ReturnType<typeof useEditor>) {
  const [aiResult, setAIResult] = useState<AISearchResult>({
    content: "",
    loading: false,
  })

  const { data: aiData } = api.research.openaiapi.useQuery(
    {
      query: editor?.state.selection.content().content?.firstChild?.text || "",
    },
    {
      enabled: false,
    },
  )

  function handleAISearch() {
    if (!editor) return

    const selectedText =
      editor.state.selection.content().content?.firstChild?.text

    if (!selectedText) return

    setAIResult({ content: "", loading: true })

    try {
      if (aiData) {
        setAIResult({ content: aiData.content, loading: false })
      }
    } catch (error) {
      console.error("Error fetching AI results:", error)
      setAIResult({ content: "Error fetching results", loading: false })
    }
  }

  return { aiResult, handleAISearch }
}

function FloatingFormatMenu({
  editor,
  position,
}: {
  editor: Editor | null
  position: FloatingMenuPosition
}) {
  if (!position.show) return null

  return (
    <div
      className="fixed z-50 flex gap-1 rounded-md border border-gray-200 bg-white p-1 shadow-lg"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translateX(-50%) translateY(-100%)",
      }}
    >
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleBold().run()}
        className={cn(
          "hover:bg-gray-100",
          editor?.isActive("bold") && "bg-gray-200",
        )}
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleItalic().run()}
        className={cn(
          "hover:bg-gray-100",
          editor?.isActive("italic") && "bg-gray-200",
        )}
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleStrike().run()}
        className={cn(
          "hover:bg-gray-100",
          editor?.isActive("strike") && "bg-gray-200",
        )}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleUnderline().run()}
        className={cn(
          "hover:bg-gray-100",
          editor?.isActive("underline") && "bg-gray-200",
        )}
      >
        <UnderlineIcon className="h-4 w-4" />
      </Button>
    </div>
  )
}

function AIResearchSidebar({
  editor,
  aiResult,
  onSearch,
}: {
  editor: any
  aiResult: AISearchResult
  onSearch: () => void
}) {
  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 mx-auto max-w-2xl p-4">
        <div className="mb-4 flex flex-col gap-4">
          <h5 className="text-center text-lg font-semibold">
            AI Research Assistant
          </h5>
          <Button
            size="sm"
            variant="outline"
            onClick={onSearch}
            disabled={
              !editor?.state.selection.content().content?.firstChild?.text
            }
            className={cn(
              "w-full gap-2",
              editor?.state.selection.content().content?.firstChild?.text
                ? "opacity-100"
                : "opacity-50",
            )}
          >
            {aiResult.loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Search Selection
          </Button>
        </div>

        <div className="prose prose-sm max-w-none">
          {aiResult.loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : aiResult.content ? (
            <div className="rounded-lg bg-gray-50 p-4">{aiResult.content}</div>
          ) : (
            <p className="py-8 text-center text-gray-500">
              Highlight any text in your script to search for information using
              AI
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function ScriptEditor() {
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "<p>Start writing</p>",
    editorProps: {
      attributes: {
        class:
          "prose prose-lg max-w-none focus:outline-none min-h-screen px-8 py-6 prose-headings:text-gray-500 prose-p:text-gray-300 text-center",
      },
    },
    autofocus: true,
    editable: true,
    parseOptions: {
      preserveWhitespace: "full",
    },
  })

  const menuPosition = useFloatingMenu(editor)
  const { aiResult, handleAISearch } = useAISearch(editor)
  const [title, setTitle] = useState("")

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-6 py-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Script title"
            className="mb-2 w-full border-none text-xl font-bold placeholder:text-gray-300 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor?.chain().focus().toggleBold().run()}
              className={cn(editor?.isActive("bold") && "bg-gray-100")}
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              className={cn(editor?.isActive("italic") && "bg-gray-100")}
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              className={cn(editor?.isActive("underline") && "bg-gray-100")}
            >
              <UnderlineIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor?.chain().focus().setHorizontalRule().run()}
            >
              <Minus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <FloatingFormatMenu editor={editor} position={menuPosition} />

      <div className="flex flex-1">
        <div className="flex-1">
          <EditorContent
            editor={editor}
            className="prose-pre:whitespace-pre-wrap min-h-screen focus:outline-none"
          />
        </div>

        <AIResearchSidebar
          editor={editor}
          aiResult={aiResult}
          onSearch={handleAISearch}
        />
      </div>
    </div>
  )
}
