import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { Editor, useEditor } from "@tiptap/react"
import {
  Bold as BoldIcon,
  Heading1,
  Heading2,
  Heading3,
  Italic as ItalicIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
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
        <SelectTrigger className="w-[180px] border-none hover:bg-gray-100 dark:bg-neutral-800 dark:hover:bg-neutral-700">
          <SelectValue placeholder="Select style" />
        </SelectTrigger>

        <SelectContent>
          <SelectGroup>
            <SelectGroup>
              <div className="px-2 py-1.5 text-sm font-semibold">Hierarchy</div>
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
