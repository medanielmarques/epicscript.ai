export type Message = {
  id: string
  chatId: string
  role: "user" | "assistant"
  content: string
  context: unknown | null
  createdAt: Date
  updatedAt: Date | null
}

export type Chat = {
  id: string
  scriptId: string
  title: string
  aiContextSummary: string | null
  userTopicsSummary: {
    topic: string
    finding: string
    timestamp: string
  }[]
  messagesSinceLastSummary: number
  createdAt: Date
  updatedAt: Date | null
}
