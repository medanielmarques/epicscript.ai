import { ResearchCard } from "@/components/research/research-card"
import { ResearchCardSkeleton } from "@/components/research/research-card-skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ResearchCardsProvider } from "@/contexts/research-cards-context"
import { useSearchCards } from "@/hooks/use-search-cards"
import { cn } from "@/lib/utils"
import { useLoadingCardsStore } from "@/stores/loading-cards-store"
import type { ResearchCardContent } from "@/types/research-card"
import { api } from "@/utils/api"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

type Card = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  isPinned?: boolean
}

export function ResearchSidebar({
  isRightSidebarCollapsed,
}: {
  isRightSidebarCollapsed: boolean
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const loadingCards = useLoadingCardsStore((state) => state.loadingCards)

  const { data: cards, isLoading } = api.cards.get.useQuery(
    { scriptId: scriptId ?? "" },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
    },
  )

  const { mutate: updateScript } = api.script.update.useMutation()

  useEffect(() => {
    setIsSidebarCollapsed(isRightSidebarCollapsed)
  }, [isRightSidebarCollapsed])

  // Sort cards: pinned first, then by creation date
  const sortedCards: Card[] | undefined = cards
    ?.map((card) => ({
      id: card.id,
      content: card.content as ResearchCardContent,
      isCollapsed: card.isCollapsed,
      isPinned: card.isPinned ?? false,
    }))
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return 0
    })

  const { searchTerm, setSearchTerm, filteredCards } =
    useSearchCards(sortedCards)

  // Sync search term with URL
  const handleSearch = (value: string) => {
    setSearchTerm(value)
    const currentQuery = { ...router.query }
    if (value) {
      currentQuery.search = value
    } else {
      delete currentQuery.search
    }
    router.replace({
      pathname: router.pathname,
      query: currentQuery,
    })
  }

  const handleCollapseSidebar = () => {
    const isCollapsed = !isSidebarCollapsed
    setIsSidebarCollapsed(isCollapsed)
    updateScript({ id: scriptId, isRightSidebarCollapsed: isCollapsed })
  }

  // Se não tiver scriptId, não renderiza nada
  if (!scriptId) return null

  return (
    <div
      className={cn(
        "relative flex flex-col border-l border-gray-200 bg-background transition-all duration-300 dark:border-gray-600 dark:bg-background",
        isSidebarCollapsed ? "w-16" : "w-full md:w-96",
      )}
    >
      {/* Collapse button - fixed position */}
      <div
        className="fixed top-1/2 z-50 -translate-y-1/2"
        style={{ right: isSidebarCollapsed ? "3rem" : "23rem" }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full border bg-background shadow-md hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={handleCollapseSidebar}
        >
          {isSidebarCollapsed ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Main content - only show when not collapsed */}
      <div className={cn("flex-1", isSidebarCollapsed ? "hidden" : "block")}>
        <div className="max-h-screen overflow-y-auto p-6 scrollbar-hide">
          {/* Search input */}
          <div className="top-0 z-10 mb-4 bg-background pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                data-testid="research-card-search"
                type="text"
                placeholder="Search cards..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {/* Show loading skeletons */}
            {Array.from({ length: loadingCards }).map((_, i) => (
              <ResearchCardSkeleton key={`loading-${i}`} />
            ))}

            {/* Show existing cards or empty state */}
            {isLoading ? (
              <ResearchCardSkeleton />
            ) : filteredCards.length ? (
              <ResearchCardsProvider>
                {filteredCards.map((card) => (
                  <ResearchCard
                    data-testid={`research-card-${card.id}`}
                    key={card.id}
                    id={card.id}
                    content={card.content}
                    isCollapsed={card.isCollapsed}
                    isPinned={card.isPinned ?? false}
                  />
                ))}
              </ResearchCardsProvider>
            ) : searchTerm ? (
              <div className="rounded-lg border bg-muted p-4 text-center text-sm text-muted-foreground">
                No cards found matching your search
              </div>
            ) : (
              <div className="rounded-lg border bg-muted p-4 text-center text-sm text-muted-foreground">
                Start writing your script and cards with information will appear
                here
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsed state - show minimal UI */}
      {isSidebarCollapsed && (
        <div className="fixed inset-y-0 right-0 flex w-16 items-center justify-center">
          <span className="rotate-90 text-sm font-medium text-gray-500 dark:text-gray-400">
            Research
          </span>
        </div>
      )}
    </div>
  )
}
