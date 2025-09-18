import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { cn } from "@/lib/utils"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { api } from "@/utils/api"
import { type Editor } from "@tiptap/react"
import {
  Check,
  Copy,
  Globe,
  Loader2,
  LockKeyhole,
  Menu,
  Share2,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

type Script = {
  title: string | null
  content: any
  status: "draft" | "reviewed" | "finished" | "recorded" | "edited"
  id: string
  isPublic: boolean
  userId: string
  createdAt: Date
  updatedAt: Date | null
  deletedAt: Date | null
}

export function Header({ script }: { script: Script | null | undefined }) {
  const utils = api.useUtils()
  const { editor, isReadOnly, initialContent } = useScriptEditorContext()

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

  function handleUpdateTitle() {
    if (!script?.id || !title || title === script.title) return

    updateScript({ id: script.id, title })
  }

  return (
    <div
      className={cn("border-b bg-background transition-opacity duration-300")}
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
                    <Link href="/scripts/folder/home">Dashboard</Link>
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

          <div className="hidden items-center gap-1 sm:flex sm:gap-2">
            {!isReadOnly && (
              <>
                {process.env.NODE_ENV === "development" && (
                  <SampleScriptButton editor={editor} />
                )}
                <Link href="/scripts/folder/home">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="back-to-scripts"
                  >
                    Dashboard
                  </Button>
                </Link>

                <ShareButton script={script} />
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

function SampleScriptButton({ editor }: { editor: Editor | null }) {
  const sampleScript = `
<p>When you hear the name One Piece, you might imagine a classic pirate adventure filled with treasure hunts and high-seas escapades. But this isn’t just any swashbuckling saga—it's an epic that outsmarts every expectation with layers of ingenious storytelling and artistry. The series turns every preconceived notion on its head, and today, I'll show you exactly how it goes far beyond what you might think.</p>
<p>First off, let’s talk about the world itself—the crazy geography that makes every new island feel like an unpredictable adventure. From islands where the laws of gravity seem optional to seas where the impossible becomes routine, One Piece's world design is as quirky as it is brilliant. This outlandish terrain isn’t just for show; it fuels creative battles, unexpected alliances, and even surprising emotional twists. Imagine navigating a funhouse where every turn sets the stage for bigger, bizarre surprises—it's a wild ride that keeps you guessing.</p>
<p>And then there are those moments that catch you off guard, merging humor with a punch of emotion. One Piece masterfully blends laugh-out-loud antics with heart-tugging scenes that leave a lasting impact. In one minute you might be clapping along to a raucous celebration, and the next you’re drawn into a tender exchange that proves even the boldest adventurers have hearts. These bittersweet fluctuations not only keep the narrative fresh but remind us that even in a world of fantastical exploits, genuine emotion always finds a way to shine.</p>
<p>But if there's one element that truly steals the show, it's the unforgettable character development. Every crewmember, from the ever-determined captain to the delightfully eccentric sidekicks, evolves in ways that are as unpredictable as a storm at sea. Their growth unfolds with the kind of authenticity that sets One Piece apart from any other tale, transforming each episode into a journey of discovery that strikes you right in the feels. This deep-dive into human nature is what elevates the series from a great adventure to a masterpiece of character exploration.</p>
<p>In the end, One Piece is a symphony of clever storytelling, wild innovation, soul-stirring emotions, and character arcs that keep evolving long after the credits roll. By balancing outrageous world-building with moments of genuine relatability, it doesn’t just meet the lofty promises of its title—it exceeds them in every conceivable way. So whether you're a die-hard fan or a curious newcomer, get ready to set sail on a journey that redefines what it means to be truly epic.</p>
  `

  const handleAddSampleScript = () => {
    editor?.chain().insertContent(sampleScript).run()
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleAddSampleScript}>
      Add Sample Script
    </Button>
  )
}
