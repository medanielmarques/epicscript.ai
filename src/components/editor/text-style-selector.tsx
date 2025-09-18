import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Editor } from "@tiptap/react"
import { Heading, List, ListOrdered, Pilcrow } from "lucide-react"

type TextStyle = "paragraph" | "h3" | "bullet" | "ordered"

const HEADING_LEVEL = 3

const ICON_SIZE = "h-4 w-4"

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

export function TextStyleSelector() {
  const { editor } = useScriptEditorContext()

  return (
    <Select
      value={getActiveTextStyle(editor)}
      onValueChange={(value) => applyTextStyle(editor, value as TextStyle)}
    >
      <SelectTrigger className="h-8 w-[180px] border-none bg-transparent hover:bg-muted">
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
