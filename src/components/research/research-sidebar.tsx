import { NewResearchCard } from "@/components/research/research-card"
import { ResearchCardSkeleton } from "@/components/research/research-card-skeleton"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ResearchCardContent } from "@/types/research-card"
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
  const { mutate: deleteCard } = api.cards.delete.useMutation({
    onSuccess: () => {
      void utils.cards.get.invalidate()
    },
  })

  return (
    <div
      className={cn(
        "relative flex flex-col border-l border-gray-200 bg-white transition-all duration-300",
        isCollapsed ? "w-12" : "w-full md:w-96",
      )}
    >
      {/* Collapse button - positioned in the middle */}
      <div className="fixed inset-y-0 flex w-12 items-center">
        <Button
          variant="ghost"
          size="icon"
          className="z-20 -ml-4 h-8 w-8 transform rounded-full border bg-white shadow-sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Main content - only show when not collapsed */}
      <div className={cn("flex-1", isCollapsed ? "hidden" : "block")}>
        <div className="max-h-screen overflow-y-auto p-6 scrollbar-hide">
          <div className="flex flex-col gap-4">
            {isLoading ? (
              <ResearchCardSkeleton />
            ) : cards?.length ? (
              cards.map((card) => (
                <NewResearchCard
                  key={card.id}
                  id={card.id}
                  content={card.content as ResearchCardContent}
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
        <div className="fixed inset-y-0 right-0 flex w-12 items-center justify-center">
          <span className="rotate-90 text-sm font-medium text-gray-500">
            Research
          </span>
        </div>
      )}
    </div>
  )
}
