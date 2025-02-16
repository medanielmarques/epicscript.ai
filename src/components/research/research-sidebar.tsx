import { ResearchCard } from "@/components/research/research-card"
import { ResearchCardSkeleton } from "@/components/research/research-card-skeleton"
import { Input } from "@/components/ui/input"
import { ResearchCardsProvider } from "@/contexts/research-cards-context"
import { useSearchCards } from "@/hooks/use-search-cards"
import { cn } from "@/lib/utils"
import { useLoadingCardsStore } from "@/stores/loading-cards-store"
import type { ResearchCardContent } from "@/types/research-card"
import { api } from "@/utils/api"
import { Search } from "lucide-react"
import { useRouter } from "next/router"

type Card = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  isPinned?: boolean
}

export function ResearchSidebar() {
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

  if (!scriptId) return null

  return (
    <div
      className={cn(
        "relative flex flex-col bg-background transition-all duration-300 dark:bg-background",
      )}
    >
      <div className={cn("flex-1")}>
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
    </div>
  )
}
