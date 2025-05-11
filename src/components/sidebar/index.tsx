import { Chat } from "@/components/sidebar/chat"
import { ProductionNotes } from "@/components/sidebar/production-notes"
import { ScriptWriter } from "@/components/sidebar/script-writer"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useScriptId } from "@/hooks/use-script-id"
import { cn } from "@/lib/utils"
import {
  useIsMobileSidebarOpen,
  useToggleMobileSidebar,
} from "@/store/toggle-mobile-sidebar"
import { api } from "@/utils/api"
import { type Editor } from "@tiptap/react"
import {
  ChevronsLeft,
  ChevronsRight,
  MessageSquare,
  PenLine,
  Video,
} from "lucide-react"
import { useEffect, useState } from "react"

type Tab = {
  id: "chat" | "script-writer" | "production-notes"
  name: string
  mobileName: "Research" | "Writer" | "Notes"
}

const TABS: Tab[] = [
  {
    id: "chat",
    name: "AI Chat",
    mobileName: "Research",
  },
  {
    id: "script-writer",
    name: "Script Writer",
    mobileName: "Writer",
  },
  {
    id: "production-notes",
    name: "Production Notes",
    mobileName: "Notes",
  },
]

type SidebarProps = {
  initialCollapsed: boolean
  editor: Editor | null
  isReadOnly: boolean
}

export function Sidebar({
  initialCollapsed,
  editor,
  isReadOnly,
}: SidebarProps) {
  const initialActiveTab = isReadOnly ? "production-notes" : "chat"

  const [activeTab, setActiveTab] = useState<Tab["id"]>(initialActiveTab)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(initialCollapsed)

  const isMobileSidebarOpen = useIsMobileSidebarOpen()
  const toggleMobileSidebar = useToggleMobileSidebar()

  const scriptId = useScriptId()

  const { data: script } = api.script.get.useQuery(
    { id: scriptId },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
      retry: false,
    },
  )

  const updateScriptMutation = api.script.update.useMutation()

  function handleTabClick(tabId: Tab["id"]) {
    setActiveTab(tabId)
    setIsSidebarCollapsed(false)
  }

  function handleToggleSidebar() {
    const sidebarState = !isSidebarCollapsed

    setIsSidebarCollapsed(sidebarState)

    updateScriptMutation.mutate({
      id: scriptId,
      isSidebarCollapsed: sidebarState,
    })
  }

  const handleChangeMobileSidebar = () => {
    const isMobileSidebarCollapsed = !isMobileSidebarOpen

    toggleMobileSidebar()
    setIsSidebarCollapsed(isMobileSidebarCollapsed)

    updateScriptMutation.mutate({
      id: scriptId,
      isSidebarCollapsed: isMobileSidebarCollapsed,
    })
  }

  useEffect(() => {
    if (script) {
      setIsSidebarCollapsed(script.isSidebarCollapsed ?? initialCollapsed)
    }
  }, [script, initialCollapsed])

  useEffect(() => {
    setActiveTab(isReadOnly ? "production-notes" : "chat")
  }, [isReadOnly])

  return (
    <>
      <MobileSidebar
        isMobileSidebarOpen={isMobileSidebarOpen}
        handleChangeMobileSidebar={handleChangeMobileSidebar}
      >
        <SidebarContent
          isSidebarCollapsed={isSidebarCollapsed}
          isMobileSidebarOpen={isMobileSidebarOpen}
          handleToggleSidebar={handleToggleSidebar}
          handleTabClick={handleTabClick}
          activeTab={activeTab}
          editor={editor}
          isReadOnly={isReadOnly}
        />
      </MobileSidebar>

      <DesktopSidebar>
        <SidebarContent
          isSidebarCollapsed={isSidebarCollapsed}
          isMobileSidebarOpen={isMobileSidebarOpen}
          handleToggleSidebar={handleToggleSidebar}
          handleTabClick={handleTabClick}
          activeTab={activeTab}
          editor={editor}
          isReadOnly={isReadOnly}
        />
      </DesktopSidebar>
    </>
  )
}

type SidebarContentProps = {
  isSidebarCollapsed: boolean
  isMobileSidebarOpen: boolean
  handleToggleSidebar: () => void
  handleTabClick: (tabId: Tab["id"]) => void
  activeTab: Tab["id"]
  editor: Editor | null
  isReadOnly: boolean
}

function SidebarContent({
  isSidebarCollapsed,
  isMobileSidebarOpen,
  handleToggleSidebar,
  handleTabClick,
  activeTab,
  editor,
  isReadOnly,
}: SidebarContentProps) {
  return (
    <div
      className={cn(
        "flex w-full justify-center md:w-[520px] md:max-w-[520px]",
        isSidebarCollapsed &&
          !isMobileSidebarOpen &&
          "w-12 max-w-12 xl:max-w-12",
      )}
    >
      <div
        className={cn(
          "flex-col border-l-0 sm:border-l",
          isSidebarCollapsed && "flex border-none",
        )}
      >
        <div
          className={cn(
            "flex items-center bg-background p-2",
            isSidebarCollapsed &&
              "flex flex-col items-center gap-2 bg-background p-2",
          )}
        >
          {!isMobileSidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleSidebar}
              className="hidden rounded-full text-muted-foreground sm:flex"
            >
              {isSidebarCollapsed ? (
                <ChevronsLeft className="size-5" />
              ) : (
                <ChevronsRight className="size-5" />
              )}
            </Button>
          )}

          <div
            className={cn(
              "flex w-full items-center justify-center",
              isSidebarCollapsed && !isMobileSidebarOpen && "hidden",
            )}
          >
            {!isReadOnly &&
              TABS.map((tab) => (
                <Button
                  key={tab.id}
                  variant="ghost"
                  size="default"
                  onClick={() => handleTabClick(tab.id)}
                  className={cn(
                    "flex h-9 items-center gap-2 text-xs sm:text-sm",
                    activeTab === tab.id && "py-0 font-bold",
                  )}
                >
                  <SidebarIcon tab={tab} active={activeTab === tab.id} />
                  <span className="hidden sm:block">{tab.name}</span>
                  <span className="block sm:hidden">{tab.mobileName}</span>
                </Button>
              ))}
          </div>
        </div>

        {(!isSidebarCollapsed || isMobileSidebarOpen) &&
          getSidebarComponent({ activeTab, editor, isReadOnly })}
      </div>
    </div>
  )
}

type MobileSidebarProps = {
  isMobileSidebarOpen: boolean
  handleChangeMobileSidebar: () => void
  children: React.ReactNode
}

function MobileSidebar({
  isMobileSidebarOpen,
  handleChangeMobileSidebar,
  children,
}: MobileSidebarProps) {
  return (
    <Sheet open={isMobileSidebarOpen} onOpenChange={handleChangeMobileSidebar}>
      <SheetTrigger asChild className="hidden sm:block">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-muted-foreground xl:hidden"
        >
          <ChevronsLeft className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[90%] p-0 sm:w-[520px] sm:max-w-[520px]"
        closeButton={false}
      >
        <SheetDescription className="sr-only">Sidebar</SheetDescription>
        <SheetTitle className="sr-only">Sidebar</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  )
}

type DesktopSidebarProps = {
  children: React.ReactNode
}

function DesktopSidebar({ children }: DesktopSidebarProps) {
  return <div className="hidden xl:block">{children}</div>
}

function getSidebarComponent({
  activeTab,
  editor,
  isReadOnly,
}: {
  activeTab: Tab["id"]
  editor: Editor | null
  isReadOnly: boolean
}) {
  switch (activeTab) {
    case "chat":
      return <Chat editor={editor} />
    case "production-notes":
      return <ProductionNotes editor={editor} isReadOnly={isReadOnly} />
    case "script-writer":
      return <ScriptWriter editor={editor} />
  }
}

function SidebarIcon({ tab, active = false }: { tab: Tab; active: boolean }) {
  switch (tab.id) {
    case "chat":
      return (
        <MessageSquare
          className="size-5"
          fill={active ? "currentColor" : "none"}
        />
      )

    case "script-writer":
      return (
        <PenLine className="size-5" fill={active ? "currentColor" : "none"} />
      )

    case "production-notes":
      return (
        <Video className="size-5" fill={active ? "currentColor" : "none"} />
      )
  }
}
