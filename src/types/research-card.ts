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
  context: {
    topic: string
    type: string
    confidence: "high" | "medium" | "low"
  }
  essentials: {
    keyPoints: string[]
    quickFacts: {
      fact: string
      source: string
      confidence: "high" | "medium" | "low"
    }[]
  }
  research: {
    suggestions: {
      topic: string
      keywords: string[]
      priority: "high" | "medium" | "low"
    }[]
    sources: {
      type: string
      title: string
      relevance: string
    }[]
  }
  insights: {
    angles: string[]
    visualIdeas: string[]
    context: {
      historical?: string
      cultural?: string
    }
  }
}

export type ResearchCard = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  isPinned: boolean
}
