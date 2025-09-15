import { AICommandsMenu } from "@/components/editor/ai-commands-menu"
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
import { Editor } from "@tiptap/react"
import {
  Bold as BoldIcon,
  Heading,
  Italic as ItalicIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Sparkles,
  UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

const MENU_OFFSET_Y = 10
const ICON_SIZE = "h-4 w-4"
const HEADING_LEVEL = 3

export type FloatingMenuPosition = {
  x: number
  y: number
  show: boolean
}

type TextStyle = "paragraph" | "h3" | "bullet" | "ordered"

function useFloatingMenu(editor: Editor | null) {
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
        y: rect.top + window.scrollY - MENU_OFFSET_Y,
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

function getActiveTextStyle(editor: Editor | null): TextStyle {
  if (!editor) return "paragraph"

  if (editor.isActive("heading", { level: HEADING_LEVEL })) return "h3"
  if (editor.isActive("bulletList")) return "bullet"
  if (editor.isActive("orderedList")) return "ordered"
  return "paragraph"
}

function applyTextStyle(editor: Editor | null, style: TextStyle) {
  if (!editor) return

  const actions = {
    paragraph: () => editor.chain().focus().setParagraph().run(),
    h3: () => editor.chain().focus().setHeading({ level: HEADING_LEVEL }).run(),
    bullet: () => editor.chain().focus().toggleBulletList().run(),
    ordered: () => editor.chain().focus().toggleOrderedList().run(),
  }

  actions[style]()
}

function toggleBold(editor: Editor | null) {
  editor?.chain().focus().toggleBold().run()
}

function toggleItalic(editor: Editor | null) {
  editor?.chain().focus().toggleItalic().run()
}

function toggleStrike(editor: Editor | null) {
  editor?.chain().focus().toggleStrike().run()
}

function toggleUnderline(editor: Editor | null) {
  ;(editor as any)?.chain().focus().toggleUnderline().run()
}

function AICommandsSection({ editor }: { editor: Editor | null }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            data-testid="ai-commands-trigger"
            size="sm"
            variant="ghost"
            className="hover:bg-accent"
          >
            <Sparkles className={`mr-2 ${ICON_SIZE}`} />
            AI Commands
          </Button>
        </DropdownMenuTrigger>
        <AICommandsMenu editor={editor} />
      </DropdownMenu>
      <div className="my-auto h-5 w-[1px] bg-border" />
    </>
  )
}

function StyleSelector({ editor }: { editor: Editor | null }) {
  return (
    <Select
      value={getActiveTextStyle(editor)}
      onValueChange={(value) => applyTextStyle(editor, value as TextStyle)}
    >
      <SelectTrigger className="w-[180px] border-none hover:bg-muted">
        <SelectValue placeholder="Select style" />
      </SelectTrigger>

      <SelectContent>
        <SelectGroup>
          <SelectGroup>
            <div className="px-2 py-1.5 text-sm font-semibold">Hierarchy</div>
            <SelectItem value="paragraph">
              <div className="flex items-center gap-2">
                <Pilcrow className={ICON_SIZE} />
                <span>Paragraph</span>
              </div>
            </SelectItem>

            <SelectItem value="h3">
              <div className="flex items-center gap-2">
                <Heading className={ICON_SIZE} />
                <span>Heading</span>
              </div>
            </SelectItem>
          </SelectGroup>
          <SelectGroup>
            <div className="px-2 py-1.5 text-sm font-semibold">Lists</div>
            <SelectItem value="bullet">
              <div className="flex items-center gap-2">
                <List className={ICON_SIZE} />
                <span>Bullet List</span>
              </div>
            </SelectItem>
            <SelectItem value="ordered">
              <div className="flex items-center gap-2">
                <ListOrdered className={ICON_SIZE} />
                <span>Numbered List</span>
              </div>
            </SelectItem>
          </SelectGroup>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function FormattingButtons({ editor }: { editor: Editor | null }) {
  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => toggleBold(editor)}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("bold") && "bg-accent",
        )}
      >
        <BoldIcon className={ICON_SIZE} />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => toggleItalic(editor)}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("italic") && "bg-accent",
        )}
      >
        <ItalicIcon className={ICON_SIZE} />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => toggleStrike(editor)}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("strike") && "bg-accent",
        )}
      >
        <Minus className={ICON_SIZE} />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => toggleUnderline(editor)}
        className={cn(
          "hover:bg-accent",
          editor?.isActive("underline") && "bg-accent",
        )}
      >
        <UnderlineIcon className={ICON_SIZE} />
      </Button>
    </>
  )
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
      <AICommandsSection editor={editor} />
      <StyleSelector editor={editor} />
      <FormattingButtons editor={editor} />
    </div>
  )
}
