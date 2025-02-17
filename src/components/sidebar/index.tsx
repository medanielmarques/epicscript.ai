import { Production } from "@/components/sidebar/production"
import { Research } from "@/components/sidebar/research"
import { ScriptContext } from "@/components/sidebar/script-context"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useScriptId } from "@/hooks/use-script-id"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import {
  BookOpen,
  Camera,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react"
import { useEffect, useState } from "react"

type Tab = {
  id: "research" | "production" | "context"
  name: string
  icon: React.ReactNode
  tooltipText: string
}

const TABS: Tab[] = [
  {
    id: "research",
    name: "Research",
    tooltipText: "Research about topics",
    icon: <Search className="size-5" />,
  },
  {
    id: "context",
    name: "Context",
    tooltipText: "Context about the script",
    icon: <BookOpen className="size-5" />,
  },
  {
    id: "production",
    name: "Production",
    tooltipText: "Production notes",
    icon: <Camera className="size-5" />,
  },
]

type SidebarProps = {
  initialCollapsed: boolean
  editor: Editor | null
}

export function Sidebar({ initialCollapsed, editor }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab["id"]>("research")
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
        "flex h-screen w-full max-w-md",
        isCollapsed && "fixed right-0 top-[100px] w-auto",
      )}
    >
      <div className={cn("flex-col border-l", isCollapsed && "flex")}>
        <div
          className={cn(
            "flex items-center gap-2 bg-background p-2",
            isCollapsed && "flex flex-col items-center gap-2 bg-background p-2",
          )}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleSidebar}
            className="rounded-full"
          >
            {isCollapsed ? (
              <ChevronsLeft className="size-5" />
            ) : (
              <ChevronsRight className="size-5" />
            )}
          </Button>

          {/* separator */}
          {isCollapsed && (
            <div className="h-px w-full bg-gray-200 dark:bg-gray-700" />
          )}

          <div
            className={cn("flex items-center gap-2", isCollapsed && "flex-col")}
          >
            {TABS.map((tab) => (
              <TooltipProvider delayDuration={100} key={tab.id}>
                {isCollapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleTabClick(tab.id)}
                        className="flex h-9 items-center gap-2 rounded-full"
                      >
                        {tab.icon}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <p>{tab.tooltipText}</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Button
                    variant="ghost"
                    size="default"
                    onClick={() => handleTabClick(tab.id)}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-full",
                      activeTab === tab.id &&
                        "bg-gray-200 py-0 font-medium text-black hover:bg-gray-200 hover:text-black",
                    )}
                  >
                    {tab.icon}
                    {tab.name}
                  </Button>
                )}
              </TooltipProvider>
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
    case "research":
      return <Research />
    case "production":
      return <Production />
    case "context":
      return <ScriptContext editor={editor} />
  }
}
