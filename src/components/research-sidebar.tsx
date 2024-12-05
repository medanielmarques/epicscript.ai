import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"

import { ResearchInfoCard } from "./research-info-card"

export function ResearchSidebar({ editor }: { editor: Editor | null }) {
  const { data: cards, isLoading: isLoadingCards } =
    api.cardRouter.get.useQuery({
      scriptId: "glcjgwpkpmtw",
    })

  // useEffect(() => {
  //   if (data) {
  //     const retryFetch = async () => {
  //       for (let i = 0; i < 3; i++) {
  //         await new Promise((resolve) => setTimeout(resolve, 2000))
  //         const result = await refetch()
  //         if (result.data) break
  //       }
  //     }

  //     retryFetch()
  //   }
  // }, [data, refetch])

  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 mx-auto p-4">
        <div className="flex flex-col gap-4">
          <h5 className="text-center text-lg font-semibold">
            AI Research Assistant
          </h5>

          {isLoadingCards ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : cards ? (
            cards.map((card) => <ResearchInfoCard data={card.content} />)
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
