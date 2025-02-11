import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { cn } from "@/lib/utils"
import { Script } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  UnderlineIcon,
} from "lucide-react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

export function Header({
  editor,
  script,
}: {
  editor: Editor | null
  script: Script | null | undefined
}) {
  const router = useRouter()
  const { mutate: updateScript } = api.script.update.useMutation()

  const [title, setTitle] = useState(script?.title ?? "")

  useEffect(() => {
    if (script?.title) {
      setTitle(script.title)
    }
  }, [script?.title])

  return (
    <div className="sticky top-0 z-10 border-b border-gray-200 bg-background">
      <div className="px-6 py-2">
        <div className="flex items-center justify-between">
          <input
            data-testid="script-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => updateScript({ id: script?.id ?? "", title })}
            placeholder="Document title"
            className="rounded-8 mb-2 w-full min-w-[100px] max-w-full grow bg-background px-2 py-1 font-medium text-foreground outline-none"
          />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/scripts/folder/home")}
              data-testid="back-to-scripts"
            >
              My scripts
            </Button>
            <ExportMenu editor={editor} title={title} />
            <ToggleTheme />
          </div>
        </div>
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
            <SelectTrigger className="w-[180px] border-none">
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
            className={cn(
              editor?.isActive("bold") && "bg-gray-100 dark:bg-gray-700",
            )}
          >
            <Bold className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={cn(
              editor?.isActive("italic") && "bg-gray-100 dark:bg-gray-700",
            )}
          >
            <Italic className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            className={cn(
              editor?.isActive("underline") && "bg-gray-100 dark:bg-gray-700",
            )}
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            className={cn(
              editor?.isActive("strike") && "bg-gray-100 dark:bg-gray-700",
            )}
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
