import { NewResearchCard } from "@/components/research/research-card"
import { ResearchCardSkeleton } from "@/components/research/research-card-skeleton"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRouter } from "next/router"
import { useState } from "react"

export function ResearchSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const utils = api.useUtils()

  const { data: cards, isLoading } = api.cards.get.useQuery({ scriptId })
  // const { mutate: updateAllCards } = api.cards.updateAll.useMutation()
  const { mutate: deleteCard } = api.cards.delete.useMutation({
    onSuccess: () => {
      void utils.cards.get.invalidate()
    },
  })

  const handleCollapseAll = () => {
    // updateAllCards({ scriptId, isCollapsed: true })
  }

  const handleExpandAll = () => {
    // updateAllCards({ scriptId, isCollapsed: false })
  }

  return (
    <div
      className={cn(
        "relative flex flex-col border-l border-gray-200 bg-white transition-all duration-300",
        isCollapsed ? "w-12" : "w-full md:w-96",
      )}
    >
      {/* Collapse toggle button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -left-4 top-1/2 z-20 h-8 w-8 -translate-y-1/2 rounded-full border bg-white shadow-md"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      {/* Main content - only show when not collapsed */}
      <div className={cn("flex-1", isCollapsed ? "hidden" : "block")}>
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h5 className="text-lg font-semibold">AI Research Assistant</h5>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCollapseAll}>
                Collapse All
              </Button>
              <Button variant="outline" size="sm" onClick={handleExpandAll}>
                Expand All
              </Button>
            </div>
          </div>
        </div>

        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto p-4 scrollbar-hide">
          <div className="flex flex-col gap-4">
            {isLoading ? (
              <ResearchCardSkeleton />
            ) : cards?.length ? (
              cards.map((card) => (
                <NewResearchCard
                  key={card.id}
                  id={card.id}
                  content={card.content}
                  isCollapsed={card.isCollapsed}
                  onDelete={() => deleteCard({ id: card.id })}
                />
              ))
            ) : (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-500">
                Highlight any text in your script to search for information
                using AI
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsed state - show minimal UI */}
      {isCollapsed && (
        <div className="flex h-full items-center justify-center">
          <span className="rotate-90 text-sm font-medium text-gray-500">
            Research
          </span>
        </div>
      )}
    </div>
  )
}
