import { ResearchInfoCard } from "@/components/editor/research-info-card"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/router"

export function ResearchSidebar({ editor }: { editor: Editor | null }) {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }

  const { data: cards, isLoading: isLoadingCards } = api.cards.get.useQuery({
    scriptId,
  })

  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white p-4">
        <h5 className="text-center text-lg font-semibold">
          AI Research Assistant
        </h5>
      </div>

      <div className="max-h-[calc(100vh-4rem)] overflow-y-auto p-4 scrollbar-hide">
        <div className="flex flex-col gap-4">
          {isLoadingCards ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : cards ? (
            cards.map((card) => (
              <ResearchInfoCard
                key={card.id}
                data={card.content as Record<string, any>}
              />
            ))
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-500">
              Highlight any text in your script to search for information using
              AI
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
