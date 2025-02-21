import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useChatStore } from "@/store/chat"
import { type Chat as ChatType, type Message } from "@/types/chat"
import { api } from "@/utils/api"
import { type TRPCClientErrorLike } from "@trpc/client"
import { Loader2, Plus, Send } from "lucide-react"
import { useRouter } from "next/router"
import { useState } from "react"

export function Chat() {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const utils = api.useUtils()

  const [message, setMessage] = useState("")
  const [title, setTitle] = useState("")
  const [isCreatingChat, setIsCreatingChat] = useState(false)

  const {
    messages,
    isLoading,
    currentChatId,
    streamingMessage,
    setMessages,
    appendMessage,
    setIsLoading,
    setCurrentChatId,
    appendToStreamingMessage,
    clearStreamingMessage,
  } = useChatStore()

  const { data: chats } = api.chat.list.useQuery(
    { scriptId },
    { enabled: Boolean(scriptId), refetchOnWindowFocus: false },
  )

  const createChatMutation = api.chat.create.useMutation({
    onSuccess: (chat) => {
      if (!chat) return
      setCurrentChatId(chat.id)
      setIsCreatingChat(false)
      utils.chat.list.invalidate({ scriptId })
    },
  })

  const sendMessageSubscription = api.chat.sendMessage.useSubscription

  const handleCreateChat = async () => {
    if (!title) return
    createChatMutation.mutate({
      scriptId,
      title,
    })
    setTitle("")
  }

  const handleSendMessage = async () => {
    if (!message || !currentChatId || isLoading) return

    setIsLoading(true)
    clearStreamingMessage()

    sendMessageSubscription(
      {
        chatId: currentChatId,
        content: message,
      },
      {
        onData(data: { content: string; done: boolean }) {
          if (!data.done) {
            appendToStreamingMessage(data.content)
          } else {
            setIsLoading(false)
            utils.chat.get.invalidate({ id: currentChatId })
          }
        },
        onError(err: TRPCClientErrorLike<any>) {
          console.error("Error sending message:", err)
          setIsLoading(false)
        },
      },
    )

    setMessage("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (isCreatingChat) {
        handleCreateChat()
      } else {
        handleSendMessage()
      }
    }
  }

  const handleChatSelect = async (chat: { id: string; title: string }) => {
    setCurrentChatId(chat.id)
    const data = await utils.chat.get.fetch({ id: chat.id })
    if (data) {
      setMessages(data.messages as Message[])
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4">
        <h2 className="text-lg font-semibold">Chat</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCreatingChat(true)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* <Separator /> */}

      {isCreatingChat ? (
        <div className="flex gap-2 p-4">
          <Input
            placeholder="Chat title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button
            onClick={handleCreateChat}
            disabled={!title || createChatMutation.isPending}
          >
            {createChatMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Create"
            )}
          </Button>
        </div>
      ) : null}

      <ScrollArea className="flex-1">
        <div className="space-y-2 p-4">
          {chats?.map((chat) => (
            <Button
              key={chat.id}
              variant={chat.id === currentChatId ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => handleChatSelect(chat)}
            >
              {chat.title}
            </Button>
          ))}
        </div>
      </ScrollArea>

      {currentChatId && (
        <>
          {/* <Separator /> */}

          <ScrollArea className="flex-1">
            <div className="space-y-4 p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "assistant" ? "justify-start" : "justify-end"
                  }`}
                >
                  <div
                    className={`rounded-lg px-4 py-2 ${
                      msg.role === "assistant"
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {streamingMessage && (
                <div className="flex justify-start">
                  <div className="rounded-lg bg-secondary px-4 py-2 text-secondary-foreground">
                    {streamingMessage}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex gap-2 p-4">
            <Input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message || isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
