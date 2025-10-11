# Chat Components

Reusable chat components for rendering messages and chat interfaces throughout the application.

## Components

### `ChatMessage`

Individual chat message bubble component.

```tsx
import { ChatMessage } from "@/components/chat"

;<ChatMessage
  id="msg-1"
  role="user" // or "assistant" | "bot"
  content="Hello, how can I help you?"
/>
```

**Props:**

- `id`: Unique identifier for the message
- `role`: Message sender role (`"user"` | `"assistant"` | `"bot"`)
- `content`: Message text content
- `className?`: Optional additional CSS classes

---

### `ChatMessages`

Container for rendering a list of chat messages with proper scrolling.

```tsx
import { ChatMessages } from "@/components/chat"

;<ChatMessages
  messages={[
    { id: "1", role: "assistant", content: "Hi there!" },
    { id: "2", role: "user", content: "Hello!" },
  ]}
  className="p-4"
/>
```

**Props:**

- `messages`: Array of `ChatMessageProps`
- `className?`: Optional additional CSS classes

---

### `ChatContainer`

Complete chat interface with messages list and input field.

```tsx
import { ChatContainer } from "@/components/chat"

;<ChatContainer
  messages={messages}
  chatInput={input}
  setChatInput={setInput}
  handleChatSubmit={handleSubmit}
  placeholder="Type your message..."
  className="flex-1"
>
  {/* Optional: Additional content between messages and input */}
  <AngleSuggestions options={options} />
</ChatContainer>
```

**Props:**

- `messages`: Array of `ChatMessageProps`
- `chatInput`: Current input value (controlled)
- `setChatInput`: Function to update input value
- `handleChatSubmit`: Function called when message is submitted
- `placeholder?`: Input placeholder text
- `className?`: Optional additional CSS classes
- `children?`: Optional content to render between messages and input

---

## Utilities

### `convertScriptMessagesToChatProps`

Converts `ScriptMessage[]` to `ChatMessageProps[]` for rendering.

```tsx
import { convertScriptMessagesToChatProps } from "@/components/chat"

const scriptMessages: ScriptMessage[] = [
  { id: "1", role: "assistant", content: "Hi!" },
  { id: "2", role: "user", content: "Hello!" },
]

const chatProps = convertScriptMessagesToChatProps(scriptMessages)
// Returns: ChatMessageProps[]
```

---

## Usage Examples

### Simple Chat with Messages Only

```tsx
import {
  ChatMessages,
  convertScriptMessagesToChatProps,
} from "@/components/chat"

function MyChat({ messages }: { messages: ScriptMessage[] }) {
  return <ChatMessages messages={convertScriptMessagesToChatProps(messages)} />
}
```

### Full Chat Interface

```tsx
import {
  ChatContainer,
  convertScriptMessagesToChatProps,
} from "@/components/chat"
import { useState } from "react"

function MyFullChat({ initialMessages }: { initialMessages: ScriptMessage[] }) {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState("")

  const handleSubmit = () => {
    if (!input.trim()) return

    const newMessage = {
      id: `msg-${Date.now()}`,
      role: "user" as const,
      content: input,
    }

    setMessages([...messages, newMessage])
    setInput("")
  }

  return (
    <ChatContainer
      messages={convertScriptMessagesToChatProps(messages)}
      chatInput={input}
      setChatInput={setInput}
      handleChatSubmit={handleSubmit}
      placeholder="Ask me anything..."
    />
  )
}
```

---

## Types

```typescript
export type ChatMessageRole = "user" | "assistant" | "bot"

export type ChatMessageProps = {
  id: string
  role: ChatMessageRole
  content: string
  className?: string
}
```

---

## Where It's Used

- **GuidedChat** (`src/components/editor/guided-chat/index.tsx`): Uses `ChatMessages` for the guided script creation flow
- **OutlineMode** (`src/components/editor/outline-mode.tsx`): Uses `ChatContainer` for the outline editing assistant
- Add more usage locations as components are refactored

---

## Design Philosophy

These components follow the app's design principles:

1. **Reusable**: Single source of truth for chat UI across the app
2. **Composable**: Can be used individually or combined
3. **Type-safe**: Full TypeScript support with proper typing
4. **Flexible**: Support for custom styling and additional content
5. **Consistent**: Uniform chat experience throughout the application
