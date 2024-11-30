import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Loader2 } from "lucide-react"

import { ResearchInfoCard } from "./research-info-card"

export function ResearchSidebar({ editor }: { editor: Editor | null }) {
  const { data, isLoading } = api.research.openaiapi.useQuery(
    {
      query: editor?.state.selection.content().content?.firstChild?.text || "",
    },
    {
      // enabled: false,
    },
  )

  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 mx-auto p-4">
        <div className="flex flex-col gap-4">
          <h5 className="text-center text-lg font-semibold">
            AI Research Assistant
          </h5>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : data ? (
            <ResearchInfoCard data={data} />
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
