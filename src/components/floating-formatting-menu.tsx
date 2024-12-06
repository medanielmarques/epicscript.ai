import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { Editor, useEditor } from "@tiptap/react"
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Minus,
  UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

export type FloatingMenuPosition = {
  x: number
  y: number
  show: boolean
}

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

export function FloatingFormatMenu({ editor }: { editor: Editor | null }) {
  const position = useFloatingMenu(editor)
  const utils = api.useUtils()

  const handleAISearch = () => {
    const query =
      editor?.view.state.doc.textBetween(
        editor.state.selection.from,
        editor.state.selection.to,
      ) || ""

    // utils.scriptRouter.research.query({ query })
  }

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
        <BoldIcon className="h-4 w-4" />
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
        <ItalicIcon className="h-4 w-4" />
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
      <div className="my-auto h-5 w-[1px] bg-gray-200" />
      <Button
        size="sm"
        variant="ghost"
        onClick={handleAISearch}
        className="hover:bg-gray-100"
      >
        Ask AI ✨
      </Button>
    </div>
  )
}
