import type { ScriptCategory, WritingStyle } from "@/types/script"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useEffect, useState } from "react"

export function useScriptContext({
  scriptId,
  editor,
}: {
  scriptId: string
  editor: Editor | null
}) {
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

  const { mutate: generateScriptFromAnswers, isPending: isGeneratingScript } =
    api.scriptContext.generateScriptFromAnswers.useMutation({
      onSuccess: (script) => {
        if (!editor) return

        // Move to the end of the document
        editor.commands.setTextSelection(editor.state.doc.content.size)

        // Check if there's any content in the editor
        const hasContent = editor.state.doc.textContent.trim().length > 0

        // Add a blank line with a space character to avoid empty text node error
        editor.commands.insertContent(
          {
            type: "paragraph",
            content: [{ type: "text", text: " " }],
          },
          {
            updateSelection: true,
          },
        )

        // Only add the separator text if there's existing content
        if (hasContent) {
          editor.commands.setTextSelection(editor.state.doc.content.size)
          editor.commands.insertContent(
            {
              type: "paragraph",
              content: [{ type: "text", text: "Generated script 👇👇" }],
            },
            {
              updateSelection: true,
            },
          )
        }

        // Add the new content
        script.paragraphs.forEach((paragraph) => {
          // Move to the end before each paragraph
          editor.commands.setTextSelection(editor.state.doc.content.size)
          editor.commands.insertContent(
            {
              type: "paragraph",
              content: [{ type: "text", text: paragraph }],
            },
            {
              updateSelection: true,
            },
          )
        })

        // Dispatch a custom event to notify the suggestions hook
        const event = new CustomEvent("scriptGenerated")
        window.dispatchEvent(event)
      },
    })

  const [instructions, setInstructions] = useState("")
  const [category, setCategory] = useState<ScriptCategory | null>(null)
  const [showQuestions, setShowQuestions] = useState(false)
  const [writingStyle, setWritingStyle] = useState<WritingStyle | null>(null)

  useEffect(() => {
    if (context) {
      setInstructions(context.instructions ?? "")
    }
  }, [context?.instructions])

  useEffect(() => {
    if (context) {
      setCategory(context.category as ScriptCategory)
    }
  }, [context?.category])

  useEffect(() => {
    if (context) {
      setWritingStyle(context.writingStyle as WritingStyle)
    }
  }, [context?.writingStyle])

  useEffect(() => {
    if (context) {
      setShowQuestions(context.showQuestions ?? false)
    }
  }, [context?.showQuestions])

  const handleInstructionsChange = (value: string) => {
    setInstructions(value)
  }

  const handleCategoryChange = (value: ScriptCategory) => {
    setCategory(value)
    updateContext({ scriptId, category: value })
  }

  const handleChangeWritingStyle = (value: WritingStyle) => {
    setWritingStyle(value)
    updateContext({ scriptId, writingStyle: value })
  }

  const handleClickGenerateScript = () => {
    if (!instructions) return

    generateScriptFromAnswers({
      scriptId,
      instructions,
      writingStyle: writingStyle ?? "Casual",
    })
  }

  const handleChangeShowQuestions = () => {
    const newShowQuestions = !showQuestions
    setShowQuestions(newShowQuestions)
    updateContext({
      scriptId,
      instructions,
      showQuestions: newShowQuestions,
    })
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
    handleClickGenerateScript,
    isGeneratingScript,
  }
}
