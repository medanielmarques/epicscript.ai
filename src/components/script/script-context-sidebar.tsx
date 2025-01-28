import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useScriptContext } from "@/hooks/use-script-context"
import { cn } from "@/lib/utils"
import type { ScriptCategory } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRouter } from "next/router"
import { type ChangeEvent, useEffect, useState } from "react"

import { ScriptQuestions } from "./script-questions"

const SCRIPT_CATEGORIES = [
  { id: "storytelling", label: "Storytelling", count: 0 },
  { id: "educational", label: "Educational", count: 0 },
  { id: "tutorial", label: "Tutorial", count: 0 },
  { id: "review", label: "Review", count: 0 },
  { id: "news", label: "News/Commentary", count: 0 },
  { id: "entertainment", label: "Entertainment", count: 0 },
  { id: "interview", label: "Interview", count: 0 },
  { id: "documentary", label: "Documentary", count: 0 },
  { id: "vlog", label: "Vlog", count: 0 },
  { id: "product-demo", label: "Product Demo", count: 0 },
]

type ScriptContextSidebarProps = {
  editor: Editor | null
  isLeftSidebarCollapsed: boolean
}

export function ScriptContextSidebar({
  editor,
  isLeftSidebarCollapsed,
}: ScriptContextSidebarProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    isLeftSidebarCollapsed,
  )
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }

  const { instructions, category, handleInstructionsChange } =
    useScriptContext(scriptId)

  const { mutate: suggestScriptCategory } =
    api.scriptContext.suggestScriptCategory.useMutation()

  const { mutate: updateScript } = api.script.update.useMutation()

  useEffect(() => {
    setIsSidebarCollapsed(isLeftSidebarCollapsed)
  }, [isLeftSidebarCollapsed])

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    handleInstructionsChange(e.target.value)
  }

  const handleCreateScriptClick = () => {
    if (!instructions) return

    suggestScriptCategory({ scriptId, instructions })
    router.push(`/editor/${scriptId}?showQuestions=true`)
  }

  const handleCollapseSidebar = () => {
    const isCollapsed = !isSidebarCollapsed
    setIsSidebarCollapsed(isCollapsed)
    updateScript({ id: scriptId, isLeftSidebarCollapsed: isCollapsed })
  }

  return (
    <div
      className={cn(
        "relative flex flex-col border-r border-gray-200 bg-gray-50 transition-all duration-300 dark:border-gray-600 dark:bg-background",
        isSidebarCollapsed ? "w-16" : "w-full md:w-96",
      )}
    >
      {/* Collapse button - fixed position */}
      <div
        className="fixed top-1/2 z-50 -translate-y-1/2"
        style={{ left: isSidebarCollapsed ? "3rem" : "23rem" }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full border bg-background shadow-sm"
          onClick={handleCollapseSidebar}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Main content - only show when not collapsed */}
      <div className={cn("flex-1", isSidebarCollapsed ? "hidden" : "block")}>
        <div className="max-h-screen overflow-y-auto p-4 scrollbar-hide">
          {router.query.showQuestions !== "true" ? (
            <>
              {/* Instructions textarea */}
              <div className="mb-6">
                <label
                  htmlFor="instructions"
                  className="mb-2 block text-base font-semibold text-gray-900 dark:text-gray-100"
                >
                  What are you writing today?
                </label>
                <Textarea
                  id="instructions"
                  placeholder="Write a script for a video about the history of the internet"
                  className="min-h-[100px] resize-none bg-white dark:bg-background"
                  value={instructions}
                  onChange={handleTextChange}
                />

                <Button
                  className="mt-4 w-44 font-semibold"
                  onClick={handleCreateScriptClick}
                  disabled={!instructions}
                  data-testid="create-script-button"
                >
                  Create your script
                </Button>
              </div>

              {/* Categories section */}
              {/* <div>
                <h3 className="mb-4 text-base font-semibold text-gray-900">
                  Categories
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {SCRIPT_CATEGORIES.map((cat) => (
                    <Card
                      key={cat.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between bg-white p-2 transition-colors hover:bg-gray-50",
                        category === cat.id && "border-gray-500 bg-gray-100",
                      )}
                      onClick={() =>
                        handleCategoryChange(cat.id as ScriptCategory)
                      }
                    >
                      <span className="text-sm font-medium text-gray-700">
                        {cat.label}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {cat.count}
                      </span>
                    </Card>
                  ))}
                </div>
              </div> */}
            </>
          ) : (
            <ScriptQuestions
              scriptId={scriptId}
              instructions={instructions}
              category={category ?? "Storytelling"}
              editor={editor}
            />
          )}
        </div>
      </div>

      {/* Collapsed state - show minimal UI */}
      {isSidebarCollapsed && (
        <div className="fixed inset-y-0 left-0 flex w-16 items-center justify-center">
          <span className="rotate-90 text-sm font-medium text-gray-500 dark:text-gray-400">
            Context
          </span>
        </div>
      )}
    </div>
  )
}
