import { ScriptMessage } from "@/components/editor/types"

import { ChatMessageProps } from "./chat-message"

/**
 * Converts ScriptMessage[] to ChatMessageProps[] for rendering
 */
export function convertScriptMessagesToChatProps(
  messages: ScriptMessage[],
): ChatMessageProps[] {
  return messages.map((msg) => ({
    id: msg.id,
    role: msg.role === "assistant" ? "assistant" : "user",
    content: msg.content,
  }))
}
