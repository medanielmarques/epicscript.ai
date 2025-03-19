import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { Script } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Share2 } from "lucide-react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

type HeaderProps = {
  editor: Editor | null
  script: Script | null | undefined
  isReadOnly?: boolean
}

export function Header({ editor, script, isReadOnly }: HeaderProps) {
  const router = useRouter()
  const utils = api.useUtils()

  const { mutate: updateScript } = api.script.update.useMutation({
    onSuccess: () => {
      utils.script.get.invalidate()
    },
  })

  const [title, setTitle] = useState(script?.title ?? "")

  useEffect(() => {
    if (script?.title) {
      setTitle(script.title)
    }
  }, [script?.title])

  const handleTogglePublic = () => {
    if (!script?.id) return
    updateScript({ id: script.id, isPublic: !script.isPublic })
  }

  return (
    <div className="border-b bg-background">
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex w-full max-w-md items-center gap-2">
            <input
              data-testid="script-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => updateScript({ id: script?.id ?? "", title })}
              placeholder="Document title"
              className="w-full min-w-[100px] max-w-full grow bg-background font-medium text-foreground outline-none"
              readOnly={isReadOnly}
            />
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {!isReadOnly && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/scripts/folder/home")}
                  data-testid="back-to-scripts"
                >
                  My scripts
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleTogglePublic}
                  data-testid="toggle-public"
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  <div className="flex items-center gap-1">
                    <span className="hidden sm:block">Make</span>
                    {script?.isPublic ? "Private" : "Public"}
                  </div>
                </Button>
              </>
            )}

            <ExportMenu editor={editor} title={title} />

            <ToggleTheme />
          </div>
        </div>
      </div>
    </div>
  )
}
