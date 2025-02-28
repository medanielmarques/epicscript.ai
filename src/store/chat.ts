import { type Chat, type Message } from "@/types/chat"
import { create } from "zustand"

interface ChatState {
  chat: Chat | null
  messages: Message[]
  isLoading: boolean
  currentChatId: string | null
  streamingMessage: string
  setMessages: (messages: Message[]) => void
  setChat: (chat: Chat | null) => void
  appendMessage: (message: Message) => void
  setIsLoading: (isLoading: boolean) => void
  setCurrentChatId: (chatId: string | null) => void
  appendToStreamingMessage: (content: string) => void
  clearStreamingMessage: () => void
  isStreamingMessage: boolean
  setIsStreamingMessage: (isStreamingMessage: boolean) => void
}

export const useChatStore = create<ChatState>((set) => ({
  chat: null,
  messages: [],
  isLoading: false,
  currentChatId: null,
  streamingMessage: "",
  setMessages: (messages) => set({ messages }),
  setChat: (chat) => set({ chat }),
  appendMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setIsLoading: (isLoading) => set({ isLoading }),
  setCurrentChatId: (currentChatId) => set({ currentChatId }),
  appendToStreamingMessage: (content) =>
    set((state) => ({ streamingMessage: state.streamingMessage + content })),
  clearStreamingMessage: () => set({ streamingMessage: "" }),
  isStreamingMessage: false,
  setIsStreamingMessage: (isStreamingMessage) => set({ isStreamingMessage }),
}))
