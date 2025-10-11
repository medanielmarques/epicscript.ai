/**
 * Chat Components - Usage Examples
 *
 * This file contains examples of how to use the chat components.
 * These are NOT meant to be used in production, only as reference.
 */
import {
  ChatContainer,
  ChatMessages,
  convertScriptMessagesToChatProps,
} from "@/components/chat"
import { ScriptMessage } from "@/components/editor/types"
import { useState } from "react"

// Example 1: Simple read-only chat display
export function SimpleReadOnlyChatExample() {
  const messages: ScriptMessage[] = [
    {
      id: "1",
      role: "assistant",
      content: "Hello! How can I help you today?",
    },
    {
      id: "2",
      role: "user",
      content: "I need help with my script",
    },
    {
      id: "3",
      role: "assistant",
      content: "I'd be happy to help! What would you like to work on?",
    },
  ]

  return (
    <div className="h-screen p-4">
      <ChatMessages
        messages={convertScriptMessagesToChatProps(messages)}
        className="p-4"
      />
    </div>
  )
}

// Example 2: Interactive chat with input
export function InteractiveChatExample() {
  const [messages, setMessages] = useState<ScriptMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Welcome! I'm your AI assistant. Ask me anything!",
    },
  ])
  const [input, setInput] = useState("")

  const handleSubmit = () => {
    if (!input.trim()) return

    // Add user message
    const userMessage: ScriptMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: ScriptMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: `You said: "${input.trim()}". This is a simulated response.`,
      }
      setMessages((prev) => [...prev, aiMessage])
    }, 1000)
  }

  return (
    <div className="h-screen">
      <ChatContainer
        messages={convertScriptMessagesToChatProps(messages)}
        chatInput={input}
        setChatInput={setInput}
        handleChatSubmit={handleSubmit}
        placeholder="Type your message..."
      />
    </div>
  )
}

// Example 3: Chat with additional content (like angle suggestions)
export function ChatWithAdditionalContentExample() {
  const [messages, setMessages] = useState<ScriptMessage[]>([
    {
      id: "1",
      role: "assistant",
      content: "Choose an angle or type your own:",
    },
  ])
  const [input, setInput] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(true)

  const handleSubmit = () => {
    if (!input.trim()) return

    const userMessage: ScriptMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setShowSuggestions(false)
  }

  const handleSuggestionClick = (suggestion: string) => {
    const userMessage: ScriptMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: suggestion,
    }

    setMessages((prev) => [...prev, userMessage])
    setShowSuggestions(false)
  }

  return (
    <div className="h-screen">
      <ChatContainer
        messages={convertScriptMessagesToChatProps(messages)}
        chatInput={input}
        setChatInput={setInput}
        handleChatSubmit={handleSubmit}
        placeholder="Or type your own angle..."
      >
        {/* Additional content between messages and input */}
        {showSuggestions && (
          <div className="space-y-2 p-4">
            <button
              onClick={() => handleSuggestionClick("Behind the scenes")}
              className="w-full rounded-lg border p-3 text-left hover:bg-accent"
            >
              Behind the scenes
            </button>
            <button
              onClick={() => handleSuggestionClick("Step-by-step guide")}
              className="w-full rounded-lg border p-3 text-left hover:bg-accent"
            >
              Step-by-step guide
            </button>
          </div>
        )}
      </ChatContainer>
    </div>
  )
}

// Example 4: Split-screen chat (like OutlineMode)
export function SplitScreenChatExample() {
  const [messages, setMessages] = useState<ScriptMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Let's work on your outline together!",
    },
  ])
  const [input, setInput] = useState("")

  const handleSubmit = () => {
    if (!input.trim()) return

    const userMessage: ScriptMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
  }

  return (
    <div className="flex h-screen">
      {/* Left side - Chat */}
      <ChatContainer
        messages={convertScriptMessagesToChatProps(messages)}
        chatInput={input}
        setChatInput={setInput}
        handleChatSubmit={handleSubmit}
        placeholder="Ask about your outline..."
        className="w-1/2 border-r"
      />

      {/* Right side - Content */}
      <div className="flex w-1/2 items-center justify-center">
        <p className="text-muted-foreground">Your content goes here</p>
      </div>
    </div>
  )
}
