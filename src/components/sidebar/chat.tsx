import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getRelativeTime } from "@/lib/get-relative-date"
import { cn } from "@/lib/utils"
import { useChatStore } from "@/store/chat"
import { type Chat, type Message } from "@/types/chat"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  GalleryVerticalEnd,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { useRouter } from "next/router"
import { useEffect, useRef, useState } from "react"

export function Chat({ editor }: { editor: Editor | null }) {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const utils = api.useUtils()

  const [message, setMessage] = useState("")
  const [editingChatId, setEditingChatId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState("")
  const [pendingMessage, setPendingMessage] = useState("")
  const [chatToDelete, setChatToDelete] = useState<{
    id: string
    title: string
  } | null>(null)
  const {
    chat,
    messages,
    isLoading,
    currentChatId,
    streamingMessage,
    setMessages,
    setChat,
    appendMessage,
    setCurrentChatId,
    appendToStreamingMessage,
    clearStreamingMessage,
    isStreamingMessage,
    setIsStreamingMessage,
    setIsLoading,
  } = useChatStore()

  const { data: chats } = api.chat.list.useQuery(
    { scriptId },
    { refetchOnWindowFocus: false, enabled: !!scriptId },
  )

  const { data: currentChatData } = api.chat.get.useQuery(
    { id: currentChatId ?? "" },
    { enabled: !!currentChatId, refetchOnWindowFocus: false },
  )

  useEffect(() => {
    if (currentChatData) {
      setChat(currentChatData.chat as Chat)
      setMessages(currentChatData.messages as Message[])
    }
  }, [currentChatData, setChat, setMessages])

  // Clear messages when scriptId changes
  useEffect(() => {
    setMessages([])
    setChat(null)
    setCurrentChatId(null)
    clearStreamingMessage()
    setIsStreamingMessage(false)
    setIsLoading(false)
  }, [
    scriptId,
    setMessages,
    setChat,
    setCurrentChatId,
    clearStreamingMessage,
    setIsStreamingMessage,
    setIsLoading,
  ])

  useEffect(() => {
    if (chats && !currentChatId && chats.length > 0) {
      const mostRecentChat = chats.sort((a, b) => {
        return (
          new Date(b.updatedAt ?? b.createdAt).getTime() -
          new Date(a.updatedAt ?? a.createdAt).getTime()
        )
      })[0]

      handleChatSelect({
        id: mostRecentChat!.id,
        title: mostRecentChat!.title,
      })
    }
  }, [chats, currentChatId])

  const createChatMutation = api.chat.create.useMutation({
    onSuccess: async (chat) => {
      if (!chat) return
      utils.chat.list.invalidate({ scriptId })
      handleChatSelect({
        id: chat.id,
        title: "New Chat",
      })
    },
  })

  const updateChatMutation = api.chat.update.useMutation({
    onSuccess: () => {
      utils.chat.list.invalidate({ scriptId })
    },
  })

  const deleteChatMutation = api.chat.delete.useMutation({
    onSuccess: () => {
      utils.chat.list.invalidate({ scriptId })
    },
  })

  const handleSendMessage = async () => {
    if (!message || !currentChatId || isStreamingMessage) return

    setPendingMessage(message)
    setIsLoading(true)
    appendMessage({
      id: Date.now().toString(),
      chatId: currentChatId,
      content: message,
      role: "user",
      context: null,
      createdAt: new Date(),
      updatedAt: null,
    })
    setMessage("")
    setIsStreamingMessage(true)
  }

  api.chat.sendMessage.useSubscription(
    { chatId: currentChatId ?? "", content: pendingMessage },
    {
      enabled: isStreamingMessage && Boolean(pendingMessage),
      onData(data: { content: string; done: boolean }) {
        if (!data.done) {
          appendToStreamingMessage(data.content)
        } else {
          appendMessage({
            id: Date.now().toString(),
            chatId: currentChatId ?? "",
            content: streamingMessage ?? "",
            role: "assistant",
            context: null,
            createdAt: new Date(),
            updatedAt: null,
          })
          setIsStreamingMessage(false)
          setIsLoading(false)
          clearStreamingMessage()
          setPendingMessage("")
          utils.chat.get.invalidate({ id: currentChatId ?? "" })
        }
      },
    },
  )

  const handleCreateChat = async () => {
    createChatMutation.mutate({
      scriptId,
      title: "New Chat",
    })
  }

  const handleKeyDownSendMessage = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleChatSelect = (chat: { id: string; title: string }) => {
    setCurrentChatId(chat.id)
  }

  const handleUpdateChat = async (chat: { id: string; title: string }) => {
    if (editingChatId === chat.id) {
      updateChatMutation.mutate({ id: chat.id, title: editingTitle })
      setEditingChatId(null)
      setEditingTitle("")
    } else {
      setEditingChatId(chat.id)
      setEditingTitle(chat.title)
    }
  }

  const handleDeleteChat = async (chat: { id: string }) => {
    deleteChatMutation.mutate(chat)
    setChatToDelete(null)
  }

  const handleEditKeyDown = (
    e: React.KeyboardEvent,
    chat: { id: string; title: string },
  ) => {
    if (e.key === "Enter") {
      handleUpdateChat(chat)
    } else if (e.key === "Escape") {
      setEditingChatId(null)
      setEditingTitle("")
    }
  }

  const shouldShowUserSummary =
    chat?.userTopicsSummary && chat.userTopicsSummary.length > 0

  return (
    <div className="flex h-screen w-full flex-col sm:w-[520px] sm:max-w-[520px]">
      <div className="flex items-center justify-between py-2">
        <Popover modal>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="gap-2">
              <GalleryVerticalEnd className="h-4 w-4" /> Chats
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-60 px-0 sm:w-72 sm:max-w-[300px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between pl-4 pr-2">
                <p className="font-semibold">All Chats</p>

                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2"
                  onClick={handleCreateChat}
                  disabled={createChatMutation.isPending}
                >
                  {createChatMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> New Chat
                    </>
                  )}
                </Button>
              </div>

              <ChatList
                chats={chats || []}
                currentChatId={currentChatId}
                editingChatId={editingChatId}
                editingTitle={editingTitle}
                onChatSelect={handleChatSelect}
                onChatUpdate={handleUpdateChat}
                onChatDelete={setChatToDelete}
                onEditingTitleChange={setEditingTitle}
                onEditKeyDown={handleEditKeyDown}
              />
            </div>
          </PopoverContent>
        </Popover>

        {shouldShowUserSummary ? (
          <Popover>
            <PopoverTrigger asChild disabled={!shouldShowUserSummary}>
              <Button variant="ghost" className="gap-2">
                <FileText className="h-4 w-4" /> Chat summary
              </Button>
            </PopoverTrigger>

            <PopoverContent>
              {shouldShowUserSummary &&
                chat?.userTopicsSummary.map((item) => (
                  <li key={item}>{item}</li>
                ))}
            </PopoverContent>
          </Popover>
        ) : (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="ghost" className="gap-2" disabled>
                    <FileText className="h-4 w-4" /> Chat summary
                  </Button>
                </div>
              </TooltipTrigger>

              <TooltipContent>
                <p>Chat summary will be available after a few more messages</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {chats?.length === 0 && (
        <div
          className={cn(
            "flex flex-1 flex-col items-center gap-4 p-4",
            chats && chats.length < 0 ? "justify-start" : "justify-center",
          )}
        >
          <span className="text-sm text-muted-foreground">No chats found</span>

          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-96"
            onClick={handleCreateChat}
            disabled={createChatMutation.isPending}
          >
            {createChatMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> New Chat
              </div>
            )}
          </Button>
        </div>
      )}

      {currentChatId && (
        <div className="flex flex-col justify-between">
          <MessageList
            messages={messages}
            streamingMessage={streamingMessage}
            editor={editor}
            isLoading={isLoading}
          />

          <div className="flex gap-2 py-2 text-sm sm:p-4 sm:text-base">
            <Input
              placeholder="What's Batman's height?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDownSendMessage}
              disabled={isLoading}
            />

            <div>
              <Button
                onClick={handleSendMessage}
                disabled={!message || isLoading}
                className="h-10 w-10 rounded-full"
                size="icon"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ArrowUp className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      <DeleteDialog
        chat={chatToDelete}
        onClose={() => setChatToDelete(null)}
        onConfirm={handleDeleteChat}
      />
    </div>
  )
}

type ChatItemProps = {
  chat: { id: string; title: string; createdAt: Date }
  isSelected: boolean
  isEditing: boolean
  editingTitle: string
  onSelect: (chat: { id: string; title: string }) => void
  onUpdate: (chat: { id: string; title: string }) => void
  onDelete: (chat: { id: string; title: string }) => void
  onEditingTitleChange: (title: string) => void
  onEditKeyDown: (
    e: React.KeyboardEvent,
    chat: { id: string; title: string },
  ) => void
}

function ChatItem({
  chat,
  isSelected,
  isEditing,
  editingTitle,
  onSelect,
  onUpdate,
  onDelete,
  onEditingTitleChange,
  onEditKeyDown,
}: ChatItemProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-center justify-between p-2 hover:bg-gray-100 dark:hover:bg-neutral-600",
        isSelected &&
          "bg-gray-100 dark:bg-neutral-700 dark:hover:bg-neutral-600",
      )}
      onClick={() => onSelect(chat)}
      onMouseOver={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {isEditing ? (
        <Input
          value={editingTitle}
          onChange={(e) => onEditingTitleChange(e.target.value)}
          onKeyDown={(e) => onEditKeyDown(e, chat)}
          className="h-7 w-full sm:w-[240px]"
          onClick={(e) => e.stopPropagation()}
          autoFocus
        />
      ) : (
        <span className="max-w-full truncate font-medium text-gray-700 dark:text-neutral-200 sm:max-w-[240px]">
          {chat.title}
        </span>
      )}

      {isHovered ? (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            className="h-6 w-6 p-0 hover:bg-gray-200 dark:hover:bg-neutral-700"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onUpdate(chat)
            }}
          >
            {isEditing ? (
              <Check className="h-4 w-4" />
            ) : (
              <Pencil className="h-4 w-4" />
            )}
          </Button>

          <Button
            variant="ghost"
            className="h-6 w-6 p-0 hover:bg-gray-200 hover:text-red-500 dark:hover:bg-neutral-700"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(chat)
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <span className="text-xs text-gray-400">
          {getRelativeTime(chat.createdAt)}
        </span>
      )}
    </div>
  )
}

type ChatListProps = {
  chats: { id: string; title: string; createdAt: Date }[]
  currentChatId: string | null
  editingChatId: string | null
  editingTitle: string
  onChatSelect: (chat: { id: string; title: string }) => void
  onChatUpdate: (chat: { id: string; title: string }) => void
  onChatDelete: (chat: { id: string; title: string }) => void
  onEditingTitleChange: (title: string) => void
  onEditKeyDown: (
    e: React.KeyboardEvent,
    chat: { id: string; title: string },
  ) => void
}

function ChatList({
  chats,
  currentChatId,
  editingChatId,
  editingTitle,
  onChatSelect,
  onChatUpdate,
  onChatDelete,
  onEditingTitleChange,
  onEditKeyDown,
}: ChatListProps) {
  return (
    <ScrollArea className="h-[500px]">
      <div>
        {chats?.map((chat) => (
          <ChatItem
            key={chat.id}
            chat={chat}
            isSelected={chat.id === currentChatId}
            isEditing={chat.id === editingChatId}
            editingTitle={editingTitle}
            onSelect={onChatSelect}
            onUpdate={onChatUpdate}
            onDelete={onChatDelete}
            onEditingTitleChange={onEditingTitleChange}
            onEditKeyDown={onEditKeyDown}
          />
        ))}
      </div>
    </ScrollArea>
  )
}

type DeleteDialogProps = {
  chat: { id: string; title: string } | null
  onClose: () => void
  onConfirm: (chat: { id: string }) => void
}

function DeleteDialog({ chat, onClose, onConfirm }: DeleteDialogProps) {
  return (
    <Dialog open={Boolean(chat)} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Chat</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{chat?.title}"? This action cannot
            be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => chat && onConfirm(chat)}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type MessageListProps = {
  messages: Message[]
  streamingMessage: string | null
  editor: Editor | null
  isLoading: boolean
}

function MessageList({
  messages,
  streamingMessage,
  editor,
  isLoading,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]",
      )
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingMessage])

  return (
    <ScrollArea
      ref={scrollAreaRef}
      className="h-[calc(100dvh-12rem)] w-[320px] sm:w-[520px] xl:h-[calc(100dvh-15.5rem)]"
    >
      <div className="space-y-4 p-4">
        {messages.length > 0 ? (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-[300px] sm:w-[490px] ${
                msg.role === "assistant" ? "justify-start" : "justify-end"
              }`}
            >
              <div
                className={`flex w-fit max-w-[85%] flex-col gap-4 whitespace-pre-wrap break-words rounded-lg px-4 py-2 ${
                  msg.role === "assistant"
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {msg.content}
                {msg.role === "assistant" && (
                  <div className="flex items-center">
                    <Button
                      variant="ghost"
                      className="gap-1 py-0 hover:bg-gray-200 dark:hover:bg-neutral-800"
                      onClick={() => {
                        if (editor) {
                          editor.commands.insertContent(msg.content)
                        }
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span className="text-xs">Add to script</span>
                    </Button>

                    <Button
                      variant="ghost"
                      className="gap-1 py-0 hover:bg-gray-200 dark:hover:bg-neutral-800"
                      onClick={() => navigator.clipboard.writeText(msg.content)}
                    >
                      <Copy className="h-4 w-4" />
                      <span className="text-xs">Copy</span>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div>
            <p className="mt-4 text-center text-sm text-gray-500">
              Research anything with Epic Script AI!
            </p>
          </div>
        )}
        {isLoading && !streamingMessage && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-secondary px-4 py-2 text-secondary-foreground">
              <span className="inline-flex">
                <span className="animate-[bounce_1s_infinite] delay-100">
                  .
                </span>
                <span className="animate-[bounce_1s_infinite] delay-200">
                  .
                </span>
                <span className="animate-[bounce_1s_infinite] delay-300">
                  .
                </span>
              </span>
            </div>
          </div>
        )}
        {streamingMessage && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-secondary px-4 py-2 text-secondary-foreground">
              {streamingMessage}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  )
}
