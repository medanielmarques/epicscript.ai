import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Editor } from "@tiptap/react"
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Minus,
  UnderlineIcon,
} from "lucide-react"

const ICON_SIZE = "h-4 w-4"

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

export function TextFormattingButtons() {
  const { editor } = useScriptEditorContext()

  return (
    <div className="flex items-center gap-1">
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
    </div>
  )
}
