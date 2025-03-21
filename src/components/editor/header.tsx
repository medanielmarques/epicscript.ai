import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { Script } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Copy, Globe, Loader2, LockKeyhole, Share2 } from "lucide-react"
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

  const [isSharePopoverOpen, setIsSharePopoverOpen] = useState(false)

  const { mutate: updateScript, isPending: isUpdatingScript } =
    api.script.update.useMutation({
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

  const handleCopyLink = () => {
    if (!script?.id) return
    const link = `${window.location.origin}/editor/${script.id}`
    navigator.clipboard.writeText(link)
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

                <Popover
                  open={isSharePopoverOpen}
                  onOpenChange={setIsSharePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Share2 className="mr-2 h-4 w-4" />

                      <div className="flex items-center gap-1">
                        <span className="hidden sm:block">Share</span>
                      </div>
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="flex flex-col gap-8 bg-background py-6">
                    <div className="flex flex-col gap-4">
                      <Button
                        variant="outline"
                        onClick={handleTogglePublic}
                        disabled={isUpdatingScript}
                      >
                        {isUpdatingScript ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : script?.isPublic ? (
                          <LockKeyhole className="mr-2 h-4 w-4" />
                        ) : (
                          <Globe className="mr-2 h-4 w-4" />
                        )}
                        <span className="">
                          {script?.isPublic ? "Make Private" : "Make Public"}
                        </span>
                      </Button>

                      <span className="text-center text-sm text-muted-foreground">
                        {script?.isPublic
                          ? "Anyone with the link can view this script"
                          : "Only you can view this script"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        className="rounded-full px-8"
                        onClick={handleCopyLink}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy link
                      </Button>

                      <Button
                        variant="default"
                        className="rounded-full px-6"
                        onClick={() => setIsSharePopoverOpen(false)}
                      >
                        Done
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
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
