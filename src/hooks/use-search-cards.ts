import type { ResearchCardContent } from "@/types/research-card"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

type Card = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  isPinned?: boolean
}

export function useSearchCards(cards: Card[] | undefined) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")

  // Sync with URL on mount and when URL changes
  useEffect(() => {
    const searchFromUrl = router.query.search as string
    if (searchTerm !== searchFromUrl) {
      setSearchTerm(searchFromUrl || "")
    }
  }, [router.query.search])

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Filter cards based on debounced search term
  const filteredCards = !cards
    ? []
    : !debouncedSearchTerm
      ? cards
      : cards.filter((card) => {
          const content = card.content
          const searchableText = [
            content.context.topic,
            content.context.type,
            ...content.essentials.keyPoints,
            ...content.essentials.quickFacts.map((f) => f.fact),
            ...content.research.suggestions.map((s) => s.topic),
            ...content.research.suggestions.flatMap((s) => s.keywords),
            ...content.research.sources.map((s) => s.title),
            ...content.insights.angles,
            ...content.insights.visualIdeas,
            content.insights.context.historical,
            content.insights.context.cultural,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()

          const searchTerms = debouncedSearchTerm.toLowerCase().split(" ")
          return searchTerms.every((term) => searchableText.includes(term))
        })

  return {
    searchTerm,
    setSearchTerm,
    filteredCards,
  }
}
