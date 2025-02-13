import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Camera, Mic, Timer, Video, X } from "lucide-react"
import { useState } from "react"

type ProductionNote = {
  id: string
  content: string
  type: "b-roll" | "pause" | "tone"
  timestamp: string
}

const NOTE_TYPES = [
  {
    id: "b-roll",
    name: "B-Roll",
    description: "Suggestions for complementary footage",
    icon: Video,
  },
  {
    id: "pause",
    name: "Pause",
    description: "Timing and pacing notes",
    icon: Timer,
  },
  {
    id: "tone",
    name: "Tone",
    description: "Voice and delivery suggestions",
    icon: Mic,
  },
] as const

type ProductionSidebarProps = {
  isCollapsed: boolean
}

export function ProductionSidebar({ isCollapsed }: ProductionSidebarProps) {
  const [notes, setNotes] = useState<ProductionNote[]>([])
  const [selectedType, setSelectedType] =
    useState<(typeof NOTE_TYPES)[number]["id"]>("b-roll")
  const [newNote, setNewNote] = useState("")

  const handleAddNote = () => {
    if (!newNote.trim()) return

    setNotes([
      ...notes,
      {
        id: Math.random().toString(),
        content: newNote.trim(),
        type: selectedType,
        timestamp: new Date().toISOString(),
      },
    ])
    setNewNote("")
  }

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((note) => note.id !== id))
  }

  return (
    <div className="flex h-screen w-80 flex-col border-l bg-background">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          <span className="text-sm font-medium">Production Notes</span>
        </div>
      </div>

      <div className="flex gap-1 border-b p-2">
        {NOTE_TYPES.map((type) => {
          const Icon = type.icon
          return (
            <Button
              key={type.id}
              variant={selectedType === type.id ? "default" : "ghost"}
              size="sm"
              className="h-8 flex-1"
              onClick={() => setSelectedType(type.id)}
            >
              <Icon className="mr-1 h-4 w-4" />
              {type.name}
            </Button>
          )
        })}
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="flex flex-col gap-4">
          {notes.map((note) => {
            const type = NOTE_TYPES.find((t) => t.id === note.type)!
            const Icon = type.icon
            return (
              <div
                key={note.id}
                className="group relative rounded-lg border bg-card p-3 text-card-foreground shadow-sm"
              >
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    <Icon className="h-3 w-3" />
                    <span>{type.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={() => handleDeleteNote(note.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm">{note.content}</p>
              </div>
            )
          })}
        </div>
      </ScrollArea>

      <div className="border-t p-4">
        <Textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleAddNote()
            }
          }}
          placeholder={`Add ${selectedType === "b-roll" ? "a" : ""} ${
            NOTE_TYPES.find((t) => t.id === selectedType)?.name
          } note...`}
          className="min-h-0 resize-none"
          rows={3}
        />
      </div>
    </div>
  )
}
