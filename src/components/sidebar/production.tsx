import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useScriptId } from "@/hooks/use-script-id"
import { api } from "@/utils/api"
import { Loader2, Mic, Timer, Video } from "lucide-react"

type ProductionNoteItem = {
  moment: string
  suggestion: string
}

type ProductionNotes = {
  "b-roll": ProductionNoteItem[]
  pause: ProductionNoteItem[]
  tone: ProductionNoteItem[]
}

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

  const {
    mutate: createProductionNotes,
    isPending: isPendingCreateProductionNotes,
  } = api.productionNotes.create.useMutation()

  return (
    <div className="flex h-screen w-[450px] flex-col bg-background">
      <div className="border-b p-4">
        <h2 className="font-semibold">Production Notes</h2>
        <p className="text-sm text-muted-foreground">
          Timeline view of your video production notes
        </p>
      </div>

      {productionNotes?.length > 0 ? (
        <Timeline notes={productionNotes[0].content as ProductionNotes} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
          <span className="text-sm text-muted-foreground">
            No production notes found
          </span>

          <Button
            variant="outline"
            size="sm"
            className="w-96"
            onClick={() =>
              createProductionNotes({
                scriptId,
                context: "script content goes here",
              })
            }
            disabled={isPendingCreateProductionNotes}
          >
            {isPendingCreateProductionNotes ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              "Create notes for your team"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}

function TimelineItem({
  type,
  moment,
  suggestion,
}: {
  type: "b-roll" | "pause" | "tone"
  moment: string
  suggestion: string
}) {
  const icons = {
    "b-roll": <Video className="h-4 w-4" />,
    pause: <Timer className="h-4 w-4" />,
    tone: <Mic className="h-4 w-4" />,
  }

  const colors = {
    "b-roll": "bg-blue-500/10 text-blue-500 ring-blue-500/20",
    pause: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
    tone: "bg-purple-500/10 text-purple-500 ring-purple-500/20",
  }

  return (
    <div className="relative flex gap-4 pb-8">
      {/* Timeline line */}
      <div className="absolute left-[19px] top-10 h-full w-[2px] bg-border" />

      {/* Icon circle */}
      <div
        className={`relative z-10 mt-2 flex h-10 w-10 items-center justify-center rounded-full ${colors[type]} ring-1 ring-inset`}
      >
        {icons[type]}
      </div>

      {/* Content */}
      <Card className="flex-1 p-4">
        <div className="mb-2 text-sm font-medium">{moment}</div>
        <p className="text-sm text-muted-foreground">{suggestion}</p>
      </Card>
    </div>
  )
}

function Timeline({ notes }: { notes: ProductionNotes }) {
  // Combinar todas as notas em uma única timeline
  const timelineItems = [
    ...notes["b-roll"].map((note) => ({ type: "b-roll" as const, ...note })),
    ...notes.pause.map((note) => ({ type: "pause" as const, ...note })),
    ...notes.tone.map((note) => ({ type: "tone" as const, ...note })),
  ]

  // Ordenar por momento (assumindo que os momentos seguem uma ordem lógica)
  const sortedItems = timelineItems.sort((a, b) => {
    const order = [
      "Opening Scene",
      "Introduction",
      "First Key Point",
      "Key Point Discussion",
      "Statistics Mention",
      "Key Statistic",
      "Emotional Story",
      "Transitioning Topics",
      "Conclusion",
      "Closing Statement",
    ]
    return order.indexOf(a.moment) - order.indexOf(b.moment)
  })

  return (
    <ScrollArea className="h-[calc(100vh-120px)]">
      <div className="space-y-2 p-4">
        {sortedItems.map((item, index) => (
          <TimelineItem
            key={`${item.type}-${index}`}
            type={item.type}
            moment={item.moment}
            suggestion={item.suggestion}
          />
        ))}
      </div>
    </ScrollArea>
  )
}
