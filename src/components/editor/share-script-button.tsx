import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { Check, Copy, Globe, Loader2, LockKeyhole, Share2 } from "lucide-react"
import { useState } from "react"

type Script = {
  id: string
  isPublic: boolean
}

export function ShareScriptButton({
  script,
}: {
  script: Script | null | undefined
}) {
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
