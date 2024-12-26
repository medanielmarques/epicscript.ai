import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { Editor, useEditor } from "@tiptap/react"
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Minus,
  Sparkles,
  UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { AICommandsMenu } from "./ai-commands-menu"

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

export function FloatingEditorMenu({ editor }: { editor: Editor | null }) {
  const position = useFloatingMenu(editor)

  if (!position.show) return null

  return (
    <div
      className="fixed z-50 flex gap-1 rounded-md border bg-popover p-1 shadow-lg"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translateX(-50%) translateY(-100%)",
      }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            data-testid="ai-commands-trigger"
            size="sm"
            variant="ghost"
            className="hover:bg-accent"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            AI Commands
          </Button>
        </DropdownMenuTrigger>
        <AICommandsMenu editor={editor} />
      </DropdownMenu>

      <div className="my-auto h-5 w-[1px] bg-border" />

      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleBold().run()}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("bold") && "bg-accent",
        )}
      >
        <BoldIcon className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleItalic().run()}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("italic") && "bg-accent",
        )}
      >
        <ItalicIcon className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleStrike().run()}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("strike") && "bg-accent",
        )}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor?.chain().focus().toggleUnderline().run()}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("underline") && "bg-accent",
        )}
      >
        <UnderlineIcon className="h-4 w-4" />
      </Button>
    </div>
  )
}
