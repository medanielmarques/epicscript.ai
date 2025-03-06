import { ScriptQuestions } from "@/components/script/script-questions"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useScriptContext } from "@/hooks/use-script-context"
import { cn } from "@/lib/utils"
import type { ScriptCategory } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useRouter } from "next/router"
import { type ChangeEvent } from "react"

const SCRIPT_CATEGORIES = [
  { id: "educational", label: "Educational" },
  { id: "tutorial", label: "Tutorial" },
  { id: "review", label: "Review" },
  { id: "news", label: "News/Commentary" },
  { id: "interview", label: "Interview" },
  { id: "documentary", label: "Documentary" },
  { id: "vlog", label: "Vlog" },
  { id: "product-demo", label: "Product Demo" },
]

type ScriptContextProps = {
  editor: Editor | null
}

export function ScriptContext({ editor }: ScriptContextProps) {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }

  const {
    instructions,
    category,
    handleInstructionsChange,
    showQuestions,
    handleChangeShowQuestions,
  } = useScriptContext(scriptId)

  const { mutate: suggestScriptCategory } =
    api.scriptContext.suggestScriptCategory.useMutation()

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    handleInstructionsChange(e.target.value)
  }

  const handleCreateScriptClick = () => {
    if (!instructions) return

    suggestScriptCategory({ scriptId, instructions })
    handleChangeShowQuestions()
  }

  return (
    <div className={cn("relative flex flex-col transition-all duration-300")}>
      <div>
        <div className="max-h-screen overflow-y-auto p-4 scrollbar-hide">
          {showQuestions ? (
            <>
              {/* Instructions textarea */}
              <div className="mb-12">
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
              <div>
                <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
                  Not sure what to write? Choose a category
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {SCRIPT_CATEGORIES.map((cat) => (
                    <Card
                      key={cat.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between bg-white p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800",
                        category === cat.id && "border-gray-500 bg-gray-100",
                      )}
                      onClick={() =>
                        handleCategoryChange(cat.id as ScriptCategory)
                      }
                    >
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-100">
                        {cat.label}
                      </span>
                    </Card>
                  ))}
                </div>
              </div>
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
    </div>
  )
}
