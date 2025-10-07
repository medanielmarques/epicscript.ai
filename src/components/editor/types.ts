export interface AngleDetails {
  id: string
  title: string
  concept: string
  idea: string
}

export interface ScriptMessage {
  id: string
  role: "user" | "assistant"
  content: string
}

export interface ScriptData {
  topic: string
  angle: AngleDetails | null
  messages: ScriptMessage[]
  duration: number
  targetWords: number
  creditsUsed: number
  outline?: string
  generatedScript?: string
}
