import { createContext, useContext, useState } from "react"

type ResearchCardsContextType = {
  expandedCardId: string | null
  setExpandedCardId: (id: string | null) => void
}

const ResearchCardsContext = createContext<
  ResearchCardsContextType | undefined
>(undefined)

export function ResearchCardsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null)

  return (
    <ResearchCardsContext.Provider
      value={{ expandedCardId, setExpandedCardId }}
    >
      {children}
    </ResearchCardsContext.Provider>
  )
}

export function useResearchCards() {
  const context = useContext(ResearchCardsContext)
  if (context === undefined) {
    throw new Error(
      "useResearchCards must be used within a ResearchCardsProvider",
    )
  }
  return context
}
