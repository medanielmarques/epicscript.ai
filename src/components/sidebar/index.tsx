import { Chat } from "@/components/sidebar/chat"
import { ProductionNotes } from "@/components/sidebar/production-notes"
import { ScriptWriter } from "@/components/sidebar/script-writer"
import { Button } from "@/components/ui/button"
import { useScriptId } from "@/hooks/use-script-id"
import { cn } from "@/lib/utils"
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
}

const TABS: Tab[] = [
  {
    id: "chat",
    name: "AI Research",
  },
  {
    id: "script-writer",
    name: "Script Writer",
  },
  {
    id: "production-notes",
    name: "Production Notes",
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
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed)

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
    setIsCollapsed(false)
  }

  function handleToggleSidebar() {
    const isSidebarCollapsed = !isCollapsed

    setIsCollapsed(isSidebarCollapsed)
    updateScriptMutation.mutate({
      id: scriptId,
      isSidebarCollapsed,
    })
  }

  useEffect(() => {
    if (script) {
      setIsCollapsed(script.isSidebarCollapsed ?? initialCollapsed)
    }
  }, [script, initialCollapsed])

  return (
    <div
      className={cn(
        "flex w-[520px] max-w-[520px] justify-center",
        isCollapsed && "w-8 sm:w-16",
      )}
    >
      <div
        className={cn("flex-col border-l", isCollapsed && "flex border-none")}
      >
        <div
          className={cn(
            "flex items-center bg-background p-2",
            isCollapsed && "flex flex-col items-center gap-2 bg-background p-2",
          )}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleSidebar}
            className="rounded-full text-gray-500 dark:text-gray-400"
          >
            {isCollapsed ? (
              <ChevronsLeft className="size-5" />
            ) : (
              <ChevronsRight className="size-5" />
            )}
          </Button>

          <div
            className={cn(
              "flex w-full items-center justify-center",
              isCollapsed && "hidden",
            )}
          >
            {TABS.filter((tab) =>
              isReadOnly ? tab.id === "production-notes" : true,
            ).map((tab) => (
              <Button
                key={tab.id}
                variant="ghost"
                size="default"
                onClick={() => handleTabClick(tab.id)}
                className={cn(
                  "flex h-9 items-center gap-2 text-sm",
                  activeTab === tab.id &&
                    "py-0 font-bold text-black hover:text-black dark:text-white",
                )}
              >
                <SidebarIcon tab={tab} active={activeTab === tab.id} />
                {tab.name}
              </Button>
            ))}
          </div>
        </div>

        {!isCollapsed && getSidebarComponent(activeTab, editor)}
      </div>
    </div>
  )
}

function getSidebarComponent(activeTab: Tab["id"], editor: Editor | null) {
  switch (activeTab) {
    case "chat":
      return <Chat editor={editor} />
    case "production-notes":
      return <ProductionNotes editor={editor} />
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
