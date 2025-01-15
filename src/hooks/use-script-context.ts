import type { ScriptCategory } from "@/types/script"
import { api } from "@/utils/api"
import { useEffect, useState } from "react"

export function useScriptContext(scriptId: string) {
  const [instructions, setInstructions] = useState("")
  const [category, setCategory] = useState<ScriptCategory | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  const utils = api.useUtils()

  const { data: context } = api.scriptContext.get.useQuery(
    {
      scriptId,
    },
    {
      enabled: !!scriptId,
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

  useEffect(() => {
    if (isDirty) {
      const timeout = setTimeout(() => {
        updateContext({
          scriptId,
          instructions,
          category: category ?? undefined,
        })
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [instructions, category, isDirty, scriptId, updateContext])

  return {
    instructions,
    category,
    handleInstructionsChange,
    handleCategoryChange,
  }
}
