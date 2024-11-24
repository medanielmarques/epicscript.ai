import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Loader2 } from "lucide-react"

export function ResearchSidebar({ editor }: { editor: Editor | null }) {
  const { data, isLoading } = api.research.openaiapi.useQuery(
    {
      query: editor?.state.selection.content().content?.firstChild?.text || "",
    },
    {
      enabled: false,
    },
  )

  return (
    <div className="w-full border-l border-gray-200 bg-white md:w-96">
      <div className="sticky top-0 mx-auto max-w-2xl p-4">
        <div className="flex flex-col gap-4">
          <h5 className="text-center text-lg font-semibold">
            AI Research Assistant
          </h5>
        </div>

        <div className="prose prose-sm max-w-none">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : data?.content ? (
            <div className="rounded-lg bg-gray-50 p-4">{data.content}</div>
          ) : (
            <p className="py-8 text-center text-gray-500">
              Highlight any text in your script to search for information using
              AI
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
