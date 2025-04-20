import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useScriptId } from "@/hooks/use-script-id"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Loader2, RefreshCcw } from "lucide-react"

type ProductionNote = {
  section: string
  suggestions: {
    visual: {
      "b-roll": string
      graphics: string
      camera: string
    }
    audio: {
      music: string
      sfx: string
    }
    delivery: {
      tone: string
      pacing: string
      emphasis: string
    }
    engagement: {
      hooks: string
      callouts: string
    }
  }
}

export function ProductionNotes({ editor }: { editor: Editor | null }) {
  const scriptId = useScriptId()
  const utils = api.useUtils()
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
    mutate: upsertProductionNotes,
    isPending: isPendingUpsertProductionNotes,
  } = api.productionNotes.upsert.useMutation({
    onSuccess: () => {
      utils.productionNotes.get.invalidate({ scriptId })
    },
  })

  function handleUpsertProductionNotes() {
    upsertProductionNotes({
      scriptId,
      script: editor?.getText() ?? "",
    })
  }

  return (
    <div className="flex h-screen w-full flex-col bg-background sm:w-[520px]">
      <div className="flex items-center justify-between gap-4 border-b p-4">
        <p className="text-center text-xs text-muted-foreground sm:text-sm">
          Production notes for you and your team
        </p>

        {productionNotes && productionNotes.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="w-[197px]"
            onClick={handleUpsertProductionNotes}
            disabled={isPendingUpsertProductionNotes}
          >
            {isPendingUpsertProductionNotes ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <>
                <RefreshCcw className="mr-2 h-4 w-4" />
                Remake/Update notes
              </>
            )}
          </Button>
        )}
      </div>

      {productionNotes && productionNotes[0]?.content ? (
        <ScrollArea className="h-[calc(100vh-160px)] pb-6">
          <div className="space-y-4 p-4">
            {(productionNotes[0].content as ProductionNote[]).map(
              (note, index) => (
                <SectionCard key={index} note={note} />
              ),
            )}
          </div>
        </ScrollArea>
      ) : (
        <div
          className={cn(
            "flex flex-1 flex-col items-center gap-4 p-4",
            productionNotes && productionNotes.length < 0
              ? "justify-start"
              : "justify-center",
          )}
        >
          <span className="text-sm text-muted-foreground">
            No production notes found
          </span>

          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-96"
            onClick={handleUpsertProductionNotes}
            disabled={isPendingUpsertProductionNotes}
          >
            {isPendingUpsertProductionNotes ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              "Create notes"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}

function SectionCard({ note }: { note: ProductionNote }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{note.section}</CardTitle>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="visual" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="visual" className="text-xs">
              Visual
            </TabsTrigger>

            <TabsTrigger value="audio" className="text-xs">
              Audio
            </TabsTrigger>

            <TabsTrigger value="delivery" className="text-xs">
              Delivery
            </TabsTrigger>

            <TabsTrigger value="engagement" className="text-xs">
              Engagement
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visual" className="space-y-4 pt-4">
            <div>
              <h4 className="mb-2 font-medium">B-Roll</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.visual["b-roll"]}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Graphics</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.visual.graphics}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Camera</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.visual.camera}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="audio" className="space-y-4 pt-4">
            <div>
              <h4 className="mb-2 font-medium">Music</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.audio.music}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Sound Effects</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.audio.sfx}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="delivery" className="space-y-4 pt-4">
            <div>
              <h4 className="mb-2 font-medium">Tone</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.delivery.tone}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Pacing</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.delivery.pacing}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Emphasis</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.delivery.emphasis}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="engagement" className="space-y-4 pt-4">
            <div>
              <h4 className="mb-2 font-medium">Hooks</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.engagement.hooks}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">Callouts</h4>
              <p className="text-sm text-muted-foreground">
                {note.suggestions.engagement.callouts}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
