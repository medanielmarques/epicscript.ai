import type { ScriptCategory, WritingStyle } from "@/types/script"
import { api } from "@/utils/api"
import { useEffect, useState } from "react"

export function useScriptContext(scriptId: string) {
  const [instructions, setInstructions] = useState("")
  const [category, setCategory] = useState<ScriptCategory | null>(null)
  const [showQuestions, setShowQuestions] = useState(false)
  const [writingStyle, setWritingStyle] = useState<WritingStyle | null>(null)
  const [isDirty, setIsDirty] = useState(false)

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
    onSuccess: () => {
      setIsDirty(false)
      void utils.scriptContext.get.invalidate()
    },
  })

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
    setIsDirty(true)
  }

  const handleCategoryChange = (value: ScriptCategory) => {
    setCategory(value)
    setIsDirty(true)
  }

  const handleChangeWritingStyle = (value: WritingStyle) => {
    setWritingStyle(value)
    setIsDirty(true)
  }

  const handleChangeShowQuestions = () => {
    setShowQuestions((q) => !q)
    setIsDirty(true)
  }

  useEffect(() => {
    if (isDirty) {
      const timeout = setTimeout(() => {
        updateContext({
          scriptId,
          instructions,
          category: category ?? undefined,
          writingStyle: writingStyle ?? undefined,
          showQuestions: showQuestions ?? undefined,
        })
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [instructions, category, writingStyle, isDirty, scriptId, updateContext])

  return {
    showQuestions,
    instructions,
    category,
    writingStyle,
    handleInstructionsChange,
    handleCategoryChange,
    handleChangeWritingStyle,
    handleChangeShowQuestions,
  }
}
