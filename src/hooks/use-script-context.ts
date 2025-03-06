import type { ScriptCategory, WritingStyle } from "@/types/script"
import { api } from "@/utils/api"
import { useEffect, useState } from "react"

export function useScriptContext(scriptId: string) {
  const utils = api.useUtils()

  const { data: context } = api.scriptContext.get.useQuery(
    {
      scriptId,
    },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
    },
  )

  const { mutate: updateContext } = api.scriptContext.update.useMutation({
    onMutate: async (newContext) => {
      // Cancel any outgoing refetches
      await utils.scriptContext.get.cancel()

      // Snapshot the previous value
      const previousContext = utils.scriptContext.get.getData()

      // Optimistically update to the new value
      utils.scriptContext.get.setData({ scriptId }, (old) => {
        if (!old) return old
        return {
          ...old,
          ...newContext,
        }
      })

      // Return a context object with the snapshotted value
      return { previousContext }
    },
    onError: (_err, _newContext, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      utils.scriptContext.get.setData({ scriptId }, context?.previousContext)
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we have the latest data
      void utils.scriptContext.get.invalidate()
    },
  })

  const [instructions, setInstructions] = useState("")
  const [category, setCategory] = useState<ScriptCategory | null>(null)
  const [showQuestions, setShowQuestions] = useState(false)
  const [writingStyle, setWritingStyle] = useState<WritingStyle | null>(null)

  console.log("category", category)

  useEffect(() => {
    if (context) {
      setInstructions(context.instructions ?? "")
      setCategory(context.category as ScriptCategory)
      setWritingStyle(context.writingStyle as WritingStyle)
      setShowQuestions(context.showQuestions ?? false)
    }
  }, [context])

  const handleInstructionsChange = (value: string) => {
    setInstructions(value)
    updateContext({ scriptId, instructions: value })
  }

  const handleCategoryChange = (value: ScriptCategory) => {
    setCategory(value)
    updateContext({ scriptId, category: value })
  }

  const handleChangeWritingStyle = (value: WritingStyle) => {
    setWritingStyle(value)
    updateContext({ scriptId, writingStyle: value })
  }

  const handleChangeShowQuestions = () => {
    const newShowQuestions = !showQuestions
    setShowQuestions(newShowQuestions)
    updateContext({ scriptId, showQuestions: newShowQuestions })
  }

  const handleClickCategory = (value: ScriptCategory) => {
    setCategory(value)
    setShowQuestions(true)
    updateContext({ scriptId, category: value, showQuestions: true })
  }

  return {
    showQuestions,
    instructions,
    category,
    writingStyle,
    handleInstructionsChange,
    handleCategoryChange,
    handleChangeWritingStyle,
    handleChangeShowQuestions,
    handleClickCategory,
  }
}
