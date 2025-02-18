import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { Script } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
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
    <div className="sticky top-0 z-10 border-b bg-background">
      <div className="px-6 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <input
              data-testid="script-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => updateScript({ id: script?.id ?? "", title })}
              placeholder="Document title"
              className="rounded-8 mb-2 w-full min-w-[100px] max-w-full grow bg-background px-2 py-1 font-medium text-foreground outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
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
      </div>
    </div>
  )
}
