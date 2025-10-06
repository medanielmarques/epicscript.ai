export interface DetailAnswer {
  question: string
  answer: string
}

export interface AngleDetails {
  id: string
  title: string
  concept: string
  idea: string
}

export interface ScriptData {
  topic: string
  angle: AngleDetails | null
  followUpAnswers: DetailAnswer[]
  directionAnswers: DetailAnswer[]
  duration: number
  targetWords: number
  creditsUsed: number
  outline?: string
  generatedScript?: string
}
