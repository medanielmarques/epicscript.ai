import { SampleScriptButton } from "@/components/editor/add-sample-script-button"
import { ExportMenu } from "@/components/editor/export-menu"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Menu } from "lucide-react"

type Script = {
  title: string | null
  id: string
  isPublic: boolean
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
        <div className="h-px bg-border" />
        <ExportMenu title={title} />
        <div className="h-px bg-border" />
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
      {!isReadOnly && process.env.NODE_ENV === "development" && (
        <SampleScriptButton />
      )}
      <ExportMenu title={title} />
    </div>
  )
}

export function Header({ script }: { script: Script | null | undefined }) {
  const { isReadOnly } = useScriptEditorContext()

  return (
    <div>
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-end">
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
