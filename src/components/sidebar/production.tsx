import { Button } from "@/components/ui/button"
import { useScriptId } from "@/hooks/use-script-id"
import { api } from "@/utils/api"
import { Loader2, Mic, Timer, Video } from "lucide-react"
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
    icon: Video,
  },
  {
    id: "pause",
    name: "Pause",
    icon: Timer,
  },
  {
    id: "tone",
    name: "Tone",
    icon: Mic,
  },
] as const

export function Production() {
  const scriptId = useScriptId()

  const { data: productionNotes } = api.productionNotes.get.useQuery(
    {
      scriptId,
    },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
    },
  )

  const { mutate: createProductionNotes } =
    api.productionNotes.create.useMutation()

  const [selectedType, setSelectedType] =
    useState<(typeof NOTE_TYPES)[number]["id"]>("b-roll")

  return (
    <div className="flex h-screen w-[450px] flex-col bg-background">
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
              disabled={productionNotes?.length === 0}
            >
              <Icon className="mr-1 h-4 w-4" />
              {type.name}
            </Button>
          )
        })}
      </div>

      <div className="p-4">
        {productionNotes?.length !== 0 ? (
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm text-muted-foreground">
              No production notes found
            </span>

            <Button
              variant="outline"
              size="sm"
              className="w-96 px-8"
              onClick={() =>
                createProductionNotes({
                  scriptId,
                  context: "script content goes here",
                })
              }
            >
              {false ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Create notes for your team (based on your script)"
              )}
            </Button>
          </div>
        ) : (
          <div>
            {productionNotes?.map((note) => (
              <div key={note.id}>notes goes here</div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
