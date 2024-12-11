type Confidence = "high" | "medium" | "low"

type Context = {
  topic: string
  type: string
  confidence: Confidence
}

type QuickFact = {
  fact: string
  source: string
  confidence: Confidence
}

type ResearchSuggestion = {
  topic: string
  keywords: string[]
  priority: Confidence
}

type Source = {
  type: string
  title: string
  relevance: string
}

type InsightContext = {
  historical: string
  cultural: string
}

export type ResearchCardContent = {
  context: Context
  essentials: {
    keyPoints: string[]
    quickFacts: QuickFact[]
  }
  research: {
    suggestions: ResearchSuggestion[]
    sources: Source[]
  }
  insights: {
    angles: string[]
    visualIdeas: string[]
    context: InsightContext
  }
}

export type ResearchCard = {
  id: string
  scriptId: string
  paragraphId: string
  content: ResearchCardContent
  isCollapsed: boolean
  createdAt: Date
}
