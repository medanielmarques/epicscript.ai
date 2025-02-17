import { ProductionSidebar } from "@/components/editor/production-sidebar"
import { ResearchSidebar } from "@/components/research/research-sidebar"
import { ScriptContextSidebar } from "@/components/script/script-context-sidebar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Editor } from "@tiptap/react"
import {
  BookOpen,
  Camera,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react"
import { useState } from "react"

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

type RightSidebarProps = {
  initialCollapsed: boolean
  editor: Editor | null
}

export function RightSidebar({ initialCollapsed, editor }: RightSidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab["id"]>("research")
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed)

  function handleTabClick(tabId: Tab["id"]) {
    setActiveTab(tabId)
    setIsCollapsed(false)
  }

  return (
    <div
      className={cn(
        "w-lg flex h-screen max-w-lg",
        isCollapsed && "fixed right-0 top-[100px]",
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
            onClick={() => setIsCollapsed(!isCollapsed)}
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
            <div className="h-px w-full bg-gray-200 dark:bg-gray-800" />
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
      return <ResearchSidebar isRightSidebarCollapsed={false} />
    case "production":
      return <ProductionSidebar isCollapsed={false} />
    case "context":
      return (
        <ScriptContextSidebar isLeftSidebarCollapsed={false} editor={editor} />
      )
  }
}
