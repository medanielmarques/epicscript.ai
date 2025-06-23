import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { cn } from "@/lib/utils"
import { useToggleMobileSidebar } from "@/store/toggle-mobile-sidebar"
import { type Script } from "@/types/script"
import { api } from "@/utils/api"
import { type Editor } from "@tiptap/react"
import {
  Check,
  ChevronsLeft,
  Copy,
  Globe,
  Loader2,
  LockKeyhole,
  Menu,
  Share2,
  Tv,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

type HeaderProps = {
  editor: Editor | null
  script: Script | null | undefined
  isReadOnly?: boolean
  isTeleprompterPlaying?: boolean
  isTeleprompterActive?: boolean
  onTeleprompterToggle?: () => void
}

export function Header({
  editor,
  script,
  isReadOnly,
  isTeleprompterPlaying = false,
  isTeleprompterActive = false,
  onTeleprompterToggle,
}: HeaderProps) {
  const utils = api.useUtils()

  const { mutate: updateScript } = api.script.update.useMutation({
    onSuccess: () => {
      void utils.script.get.invalidate()
    },
  })

  const [title, setTitle] = useState(script?.title ?? "")

  useEffect(() => {
    if (script?.title) {
      setTitle(script.title)
    }
  }, [script?.title])

  const toggleMobileSidebar = useToggleMobileSidebar()

  function handleUpdateTitle() {
    if (!script?.id || !title || title === script.title) return

    updateScript({ id: script.id, title })
  }

  return (
    <div
      className={cn(
        "border-b bg-background transition-opacity duration-300",
        isTeleprompterPlaying && "hidden",
      )}
    >
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex w-full max-w-md items-center gap-2">
            <input
              data-testid="script-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => handleUpdateTitle()}
              placeholder="Document title"
              className="w-full min-w-[100px] max-w-full grow bg-background font-medium text-foreground outline-none"
              readOnly={isReadOnly}
            />
          </div>

          <Button
            variant={isTeleprompterActive ? "default" : "ghost"}
            size="icon"
            onClick={onTeleprompterToggle}
            data-testid="toggle-teleprompter"
            className="h-8 w-10 sm:hidden"
          >
            <Tv className="h-4 w-4" />
          </Button>

          <Popover>
            <PopoverTrigger asChild className="sm:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-4 w-4" />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="flex w-52 flex-col gap-2 bg-background py-4">
              {!isReadOnly && (
                <>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/scripts/folder/home">My scripts</Link>
                  </Button>

                  <div className="h-px bg-border" />

                  <ShareButton script={script} />
                </>
              )}

              <div className="h-px bg-border" />

              <ExportMenu editor={editor} title={title} />

              <div className="h-px bg-border" />

              <div className="flex items-center justify-center pr-2">
                <ToggleTheme />
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMobileSidebar}
            data-testid="toggle-teleprompter"
            className="h-8 w-10 sm:hidden"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <div className="hidden items-center gap-1 sm:flex sm:gap-2">
            {!isReadOnly && (
              <>
                <Link href="/scripts/folder/home">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="back-to-scripts"
                  >
                    My scripts
                  </Button>
                </Link>

                <ShareButton script={script} />
              </>
            )}

            <Button
              variant={isTeleprompterActive ? "default" : "ghost"}
              size="sm"
              onClick={onTeleprompterToggle}
              data-testid="toggle-teleprompter"
            >
              <Tv className="mr-2 h-4 w-4" />
              Teleprompter
            </Button>

            <ExportMenu editor={editor} title={title} />

            <ToggleTheme />
          </div>
        </div>
      </div>
    </div>
  )
}

function ShareButton({ script }: { script: Script | null | undefined }) {
  const utils = api.useUtils()

  const [isSharePopoverOpen, setIsSharePopoverOpen] = useState(false)
  const [isCopyingLink, setIsCopyingLink] = useState(false)

  const { mutate: updateScript, isPending: isUpdatingScript } =
    api.script.update.useMutation({
      onSuccess: () => {
        void utils.script.get.invalidate()
      },
    })

  const handleTogglePublic = () => {
    if (!script?.id) return
    updateScript({ id: script.id, isPublic: !script.isPublic })
  }

  const handleCopyLink = () => {
    if (!script?.id) return
    const link = `${window.location.origin}/editor/${script.id}`
    void navigator.clipboard.writeText(link)

    setIsCopyingLink(true)
    setTimeout(() => {
      setIsCopyingLink(false)
    }, 4000)
  }

  return (
    <Popover open={isSharePopoverOpen} onOpenChange={setIsSharePopoverOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm">
          <Share2 className="mr-2 h-4 w-4" />

          <div className="flex items-center gap-1">
            <span>Share</span>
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

        <div className="flex w-full items-center justify-center">
          <Button
            variant="outline"
            className={cn(
              "w-full rounded-full px-8",
              isCopyingLink && "hover:bg-inherit",
            )}
            onClick={handleCopyLink}
          >
            {isCopyingLink ? (
              <>
                <Check className="mr-2 h-4 w-4 animate-bounce text-green-500" />
                Copied to clipboard
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy link
              </>
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
