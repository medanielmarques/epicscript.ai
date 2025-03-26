import { ScriptQuestions } from "@/components/script/script-questions"
import { WritingStyleSelect } from "@/components/script/writing-style-select"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useScriptContext } from "@/hooks/use-script-context"
import { cn } from "@/lib/utils"
import type { ScriptCategory } from "@/types/script"
import { Editor } from "@tiptap/react"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/router"
import { type ChangeEvent } from "react"

const SCRIPT_CATEGORIES = [
  "General Content",
  "Educational",
  "Tutorial",
  "Review",
  "News/Commentary",
  "Interview",
  "Documentary",
  "Vlog",
  "Product Demo",
] as ScriptCategory[]

type ScriptWriterProps = {
  editor: Editor | null
}

export function ScriptWriter({ editor }: ScriptWriterProps) {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }
  const {
    instructions,
    category,
    handleInstructionsChange,
    showQuestions,
    handleClickCategory,
    handleClickGenerateScript,
    isGeneratingScript,
    writingStyle,
    handleChangeWritingStyle,
  } = useScriptContext({ scriptId, editor })

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    handleInstructionsChange(e.target.value)
  }

  return (
    <div
      className={cn(
        "relative flex w-full flex-col transition-all duration-300 sm:w-[520px]",
      )}
    >
      <div>
        <div className="max-h-screen overflow-y-auto p-4 scrollbar-hide">
          {showQuestions ? (
            <ScriptQuestions
              scriptId={scriptId}
              instructions={instructions}
              category={category ?? "General Content"}
              editor={editor}
            />
          ) : (
            <>
              <div className="mb-4">
                <WritingStyleSelect
                  value={writingStyle ?? "Default"}
                  onValueChange={handleChangeWritingStyle}
                />
              </div>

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
                  className="max-h-[400px] min-h-[140px] bg-white dark:bg-background"
                  value={instructions}
                  onChange={handleTextChange}
                />

                <Button
                  className="mt-4 w-44 font-semibold"
                  onClick={handleClickGenerateScript}
                  disabled={!instructions || isGeneratingScript}
                  data-testid="create-script-button"
                >
                  {isGeneratingScript ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Create your script"
                  )}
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
                      key={cat}
                      className={cn(
                        "flex cursor-pointer items-center justify-between bg-white p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800",
                        category === cat && "border-gray-500 bg-gray-100",
                      )}
                      onClick={() => handleClickCategory(cat)}
                    >
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-100">
                        {cat}
                      </span>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
