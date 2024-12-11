export type ResearchCardContent = {
  context: {
    topic: string
    type: string
    confidence: "high" | "medium" | "low"
    category: string
  }
  keyPoints: string[]
  productionDetails?: {
    relevant: boolean
    details: Array<{
      fact: string
      source: string
      confidence: "high" | "medium" | "low"
    }>
  }
  technicalAnalysis?: {
    relevant: boolean
    details: Array<{
      aspect: string
      analysis: string
      comparisons: string[]
    }>
  }
  culturalContext: {
    timeContext: string
    impact: string[]
    reception: {
      critical: string
      audience: string
      metrics: string[]
    }
  }
  researchSuggestions: Array<{
    topic: string
    relevance: string
    keywords: string[]
    priority: "high" | "medium" | "low"
    estimatedValue: string
  }>
  references: Array<{
    type: "video" | "article" | "wiki" | "book" | "interview"
    title: string
    why: string
    key_timestamp?: string
    quote?: string
  }>
  contentEnhancement: {
    gaps: string[]
    angles: string[]
    hooks: string[]
    visualIdeas: string[]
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
