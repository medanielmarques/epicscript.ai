import { ProductionSidebar } from "@/components/editor/production-sidebar"
import { ResearchSidebar } from "@/components/research/research-sidebar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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
  tooltip: string
}

const TABS: Tab[] = [
  {
    id: "research",
    name: "Research",
    icon: <Search className="size-5" />,
    tooltip: "Research about topics",
  },
  {
    id: "context",
    name: "Context",
    icon: <BookOpen className="size-5" />,
    tooltip: "Context about the script",
  },
  {
    id: "production",
    name: "Production",
    icon: <Camera className="size-5" />,
    tooltip: "Production notes",
  },
]

type RightSidebarProps = {
  isCollapsed: boolean
}

export function RightSidebar({ isCollapsed }: RightSidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab["id"]>("research")

  return (
    <div className="sticky flex">
      <div className="flex flex-col items-center gap-2 border-l bg-background p-2">
        <Button
          variant="ghost"
          size="icon"
          // onClick={handleCollapseSidebar}
        >
          {isCollapsed ? (
            <ChevronsLeft className="size-5" />
          ) : (
            <ChevronsRight className="size-5" />
          )}
        </Button>

        {/* separator */}
        <div className="h-px w-full bg-gray-200 dark:bg-gray-800" />

        {TABS.map((tab) => (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon">
                  {tab.icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left">
                <p>{tab.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>

      {!isCollapsed && (
        <>
          {activeTab === "research" ? (
            <ResearchSidebar isRightSidebarCollapsed={false} />
          ) : (
            <ProductionSidebar isCollapsed={false} />
          )}
        </>
      )}
    </div>
  )
}
