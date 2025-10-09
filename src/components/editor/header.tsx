import { SampleScriptButton } from "@/components/editor/add-sample-script-button"
import { ExportMenu } from "@/components/editor/export-menu"
import { AppMode } from "@/components/editor/script-flow"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { FileText, Menu, PenLine } from "lucide-react"

type Script = {
  title: string | null
  id: string
  isPublic: boolean
}

type MobileMenuProps = {
  script: Script | null | undefined
  isReadOnly: boolean
  title: string
  mode?: AppMode
  onModeChange?: (mode: AppMode) => void
}

function MobileMenu({
  script,
  isReadOnly,
  title,
  mode,
  onModeChange,
}: MobileMenuProps) {
  const showModeToggle = mode === "outline" || mode === "writing"

  return (
    <Popover>
      <PopoverTrigger asChild className="sm:hidden">
        <Button variant="ghost" size="icon">
          <Menu className="h-4 w-4" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="flex w-52 flex-col gap-2 bg-background py-4">
        {showModeToggle && onModeChange && (
          <>
            <Tabs
              value={mode}
              onValueChange={(value) => onModeChange(value as AppMode)}
            >
              <TabsList className="w-full">
                <TabsTrigger value="outline" className="flex-1 gap-2">
                  <FileText className="h-4 w-4" />
                  Outline
                </TabsTrigger>
                <TabsTrigger value="writing" className="flex-1 gap-2">
                  <PenLine className="h-4 w-4" />
                  Writing
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="h-px bg-border" />
          </>
        )}
        {showModeToggle && <ExportMenu title={title} />}
        {showModeToggle && <div className="h-px bg-border" />}
      </PopoverContent>
    </Popover>
  )
}

type DesktopActionsProps = {
  script: Script | null | undefined
  isReadOnly: boolean
  title: string
  mode?: AppMode
  onModeChange?: (mode: AppMode) => void
}

function DesktopActions({
  script,
  isReadOnly,
  title,
  mode,
  onModeChange,
}: DesktopActionsProps) {
  const showModeToggle = mode === "outline" || mode === "writing"

  return (
    <div className="hidden items-center gap-1 sm:flex sm:gap-2">
      {showModeToggle && onModeChange && (
        <Tabs
          value={mode}
          onValueChange={(value) => onModeChange(value as AppMode)}
        >
          <TabsList>
            <TabsTrigger value="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Outline
            </TabsTrigger>
            <TabsTrigger value="writing" className="gap-2">
              <PenLine className="h-4 w-4" />
              Writing
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {!isReadOnly && process.env.NODE_ENV === "development" && (
        <SampleScriptButton />
      )}

      {showModeToggle && <ExportMenu title={title} />}
    </div>
  )
}

type HeaderProps = {
  script: Script | null | undefined
  mode?: AppMode
  onModeChange?: (mode: AppMode) => void
}

export function Header({ script, mode, onModeChange }: HeaderProps) {
  const { isReadOnly } = useScriptEditorContext()

  return (
    <div>
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-end">
          <MobileMenu
            script={script}
            isReadOnly={isReadOnly}
            title={script?.title ?? ""}
            mode={mode}
            onModeChange={onModeChange}
          />

          <DesktopActions
            script={script}
            isReadOnly={isReadOnly}
            title={script?.title ?? ""}
            mode={mode}
            onModeChange={onModeChange}
          />
        </div>
      </div>
    </div>
  )
}
