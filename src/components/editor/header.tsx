import { SampleScriptButton } from "@/components/editor/add-sample-script-button"
import { ExportMenu } from "@/components/editor/export-menu"
import { ProgressBar } from "@/components/editor/progress-bar"
import { ShareScriptButton } from "@/components/editor/share-script-button"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { api } from "@/utils/api"
import { Menu } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

type Script = {
  title: string | null
  id: string
  isPublic: boolean
}

type TitleInputProps = {
  script: Script | null | undefined
  isReadOnly: boolean
}

function TitleInput({ script, isReadOnly }: TitleInputProps) {
  const utils = api.useUtils()
  const [title, setTitle] = useState(script?.title ?? "")

  const { mutate: updateScript } = api.script.update.useMutation({
    onSuccess: () => {
      void utils.script.get.invalidate()
    },
  })

  useEffect(() => {
    if (script?.title) {
      setTitle(script.title)
    }
  }, [script?.title])

  const handleUpdateTitle = () => {
    if (!script?.id || !title || title === script.title) return
    updateScript({ id: script.id, title })
  }

  return (
    <input
      data-testid="script-title-input"
      type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      onBlur={handleUpdateTitle}
      placeholder="Document title"
      className="w-full min-w-[100px] max-w-full grow bg-background font-medium text-foreground outline-none"
      readOnly={isReadOnly}
    />
  )
}

type MobileMenuProps = {
  script: Script | null | undefined
  isReadOnly: boolean
  title: string
}

function MobileMenu({ script, isReadOnly, title }: MobileMenuProps) {
  return (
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
            <ShareScriptButton script={script} />
          </>
        )}

        <div className="h-px bg-border" />
        <ExportMenu title={title} />
        <div className="h-px bg-border" />

        <div className="flex items-center justify-center pr-2">
          <ToggleTheme />
        </div>
      </PopoverContent>
    </Popover>
  )
}

type DesktopActionsProps = {
  script: Script | null | undefined
  isReadOnly: boolean
  title: string
}

function DesktopActions({ script, isReadOnly, title }: DesktopActionsProps) {
  return (
    <div className="hidden items-center gap-1 sm:flex sm:gap-2">
      {!isReadOnly && (
        <>
          {process.env.NODE_ENV === "development" && <SampleScriptButton />}

          <Link href="/scripts/folder/home">
            <Button variant="ghost" size="sm" data-testid="back-to-scripts">
              Dashboard
            </Button>
          </Link>
          <ShareScriptButton script={script} />
        </>
      )}
      <ExportMenu title={title} />
      <ToggleTheme />
    </div>
  )
}

export function Header({ script }: { script: Script | null | undefined }) {
  const { isReadOnly } = useScriptEditorContext()

  return (
    <div>
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-between">
          {/* <div className="flex w-full max-w-md items-center gap-2">
            <TitleInput script={script} isReadOnly={isReadOnly} />
          </div> */}

          <div className="mr-4">
            <ProgressBar progress={75} currentStep={3} />
          </div>

          <MobileMenu
            script={script}
            isReadOnly={isReadOnly}
            title={script?.title ?? ""}
          />

          <DesktopActions
            script={script}
            isReadOnly={isReadOnly}
            title={script?.title ?? ""}
          />
        </div>
      </div>
    </div>
  )
}
