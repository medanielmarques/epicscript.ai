import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useScriptId } from "@/hooks/use-script-id"
import { api } from "@/utils/api"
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

export function Production() {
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

  return (
    <div className="flex h-screen w-[500px] flex-col bg-background">
      <div className="flex items-center justify-between border-b p-4">
        <p className="text-sm text-muted-foreground">
          Suggestions for your video production
        </p>

        <Button
          variant="outline"
          size="sm"
          className="w-[197px]"
          onClick={() => {
            upsertProductionNotes({
              scriptId,
              context: "script content goes here",
            })
          }}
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
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
          <span className="text-sm text-muted-foreground">
            No production notes found
          </span>

          <Button
            variant="outline"
            size="sm"
            className="w-96"
            onClick={() =>
              upsertProductionNotes({
                scriptId,
                context: "script content goes here",
              })
            }
            disabled={isPendingUpsertProductionNotes}
          >
            {isPendingUpsertProductionNotes ? (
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

function SectionCard({ note }: { note: ProductionNote }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{note.section}</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="visual" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="visual" className="flex-1">
              Visual
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex-1">
              Audio
            </TabsTrigger>
            <TabsTrigger value="delivery" className="flex-1">
              Delivery
            </TabsTrigger>
            <TabsTrigger value="engagement" className="flex-1">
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
