import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import Underline from "@tiptap/extension-underline"
import { type Editor, EditorContent, Extension, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pilcrow,
  Underline as UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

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

  const utils = api.useUtils()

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
      <Button
        size="sm"
        variant="ghost"
        onClick={() =>
          utils.research.openaiapi.fetch({
            query:
              editor?.state.selection.content().content?.firstChild?.text || "",
          })
        }
        className="hover:bg-gray-100"
      >
        Search with AI ✨
      </Button>
    </div>
  )
}

function AIResearchSidebar({
  editor,
  onSearch,
}: {
  editor: Editor | null
  onSearch: () => void
}) {
  const { data, isLoading } = api.research.openaiapi.useQuery(
    {
      query: editor?.state.selection.content().content?.firstChild?.text || "",
    },
    {
      enabled: false,
    },
  )

  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 mx-auto max-w-2xl p-4">
        <div className="flex flex-col gap-4">
          <h5 className="text-center text-lg font-semibold">
            AI Research Assistant
          </h5>
        </div>

        <div className="prose prose-sm max-w-none">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : data?.content ? (
            <div className="rounded-lg bg-gray-50 p-4">{data.content}</div>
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
    extensions: [StarterKit, Underline] as Extension[],
    content: "<p>Start writing</p>",
    editorProps: {
      attributes: {
        class:
          "prose prose-lg  [&_ol]:list-decimal [&_ul]:list-disc max-w-[800px] mx-auto focus:outline-none min-h-screen px-8 py-6",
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
      <Header editor={editor} title={title} setTitle={setTitle} />

      <FloatingFormatMenu editor={editor} position={menuPosition} />

      <div className="flex flex-1">
        <div className="flex-1">
          <EditorContent
            editor={editor}
            className="mx-auto min-h-screen max-w-[800px] focus:outline-none prose-pre:whitespace-pre-wrap"
          />
        </div>

        <AIResearchSidebar editor={editor} onSearch={handleAISearch} />
      </div>
    </div>
  )
}

function Header({
  editor,
  title,
  setTitle,
}: {
  editor: Editor | null
  title: string
  setTitle: (title: string) => void
}) {
  return (
    <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="px-6 py-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document title"
          className="text-black-3 text-4 rounded-8 mb-2 w-full min-w-[100px] max-w-full grow px-2 py-1 font-medium outline-none"
        />
        <div className="flex items-center gap-2">
          <Select
            value={
              editor?.isActive("heading", { level: 1 })
                ? "h1"
                : editor?.isActive("heading", { level: 2 })
                  ? "h2"
                  : editor?.isActive("heading", { level: 3 })
                    ? "h3"
                    : editor?.isActive("bulletList")
                      ? "bullet"
                      : editor?.isActive("orderedList")
                        ? "ordered"
                        : "paragraph"
            }
            onValueChange={(value) => {
              if (!editor) return

              switch (value) {
                case "paragraph":
                  editor.chain().focus().setParagraph().run()
                  break
                case "h1":
                  editor.chain().focus().setHeading({ level: 1 }).run()
                  break
                case "h2":
                  editor.chain().focus().setHeading({ level: 2 }).run()
                  break
                case "h3":
                  editor.chain().focus().setHeading({ level: 3 }).run()
                  break
                case "bullet":
                  editor.chain().focus().toggleBulletList().run()
                  break
                case "ordered":
                  editor.chain().focus().toggleOrderedList().run()
                  break
              }
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select style" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectGroup>
                  <div className="px-2 py-1.5 text-sm font-semibold">
                    Hierarchy
                  </div>
                  <SelectItem value="paragraph">
                    <div className="flex items-center gap-2">
                      <Pilcrow className="h-4 w-4" />
                      <span>Paragraph</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="h1">
                    <div className="flex items-center gap-2">
                      <Heading1 className="h-4 w-4" />
                      <span>Heading 1</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="h2">
                    <div className="flex items-center gap-2">
                      <Heading2 className="h-4 w-4" />
                      <span>Heading 2</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="h3">
                    <div className="flex items-center gap-2">
                      <Heading3 className="h-4 w-4" />
                      <span>Heading 3</span>
                    </div>
                  </SelectItem>
                </SelectGroup>
                <SelectGroup>
                  <div className="px-2 py-1.5 text-sm font-semibold">Lists</div>
                  <SelectItem value="bullet">
                    <div className="flex items-center gap-2">
                      <List className="h-4 w-4" />
                      <span>Bullet List</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="ordered">
                    <div className="flex items-center gap-2">
                      <ListOrdered className="h-4 w-4" />
                      <span>Numbered List</span>
                    </div>
                  </SelectItem>
                </SelectGroup>
              </SelectGroup>
            </SelectContent>
          </Select>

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
  )
}
