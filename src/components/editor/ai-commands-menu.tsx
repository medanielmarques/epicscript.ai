import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AnalysisType,
  EnhancementType,
  SimplificationStyle,
} from "@/server/api/routers/ai"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { Sparkles } from "lucide-react"

import { Button } from "../ui/button"

type AICommandsMenuProps = {
  editor: Editor | null
}

export function AICommandsMenu({ editor }: AICommandsMenuProps) {
  const { mutate: enhance } = api.ai.enhance.useMutation({
    onSuccess: (data, variables) => {
      if (!editor) return

      editor
        .chain()
        .focus()
        .setTextSelection(variables.selection)
        .unsetMark("loading")
        .insertContent(data.content)
        .run()
    },
    onError: (_error, variables) => {
      if (!editor) return

      editor
        .chain()
        .focus()
        .setTextSelection(variables.selection)
        .unsetMark("loading")
        .run()
    },
  })

  const handleEnhance = (
    type: keyof typeof EnhancementType,
    style?: keyof typeof SimplificationStyle,
    analysisType?: keyof typeof AnalysisType,
  ) => {
    if (!editor) return

    const { from, to } = editor.state.selection
    const selectedText = editor.view.state.doc.textBetween(from, to)
    const selection = { from, to }

    editor
      .chain()
      .focus()
      .setTextSelection(selection)
      .setMark("loading", { class: "animate-pulse" })
      .run()

    enhance({
      text: selectedText,
      type,
      style,
      analysisType,
      selection,
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          <span>AI Edit</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger data-testid="ai-commands-simplify-trigger">
            Simplify
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem
              data-testid="ai-commands-simplify-funny"
              onClick={() => handleEnhance("SIMPLIFY", "FUNNY")}
            >
              Funny
            </DropdownMenuItem>

            <DropdownMenuItem
              data-testid="ai-commands-simplify-casual"
              onClick={() => handleEnhance("SIMPLIFY", "CASUAL")}
            >
              Casual
            </DropdownMenuItem>

            <DropdownMenuItem
              data-testid="ai-commands-simplify-bold"
              onClick={() => handleEnhance("SIMPLIFY", "BOLD")}
            >
              Bold
            </DropdownMenuItem>

            <DropdownMenuItem
              data-testid="ai-commands-simplify-persuasive"
              onClick={() => handleEnhance("SIMPLIFY", "PERSUASIVE")}
            >
              Persuasive
            </DropdownMenuItem>

            <DropdownMenuItem
              data-testid="ai-commands-simplify-earnest"
              onClick={() => handleEnhance("SIMPLIFY", "EARNEST")}
            >
              Earnest
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger data-testid="ai-commands-analyze-trigger">
            Analyze
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem
              data-testid="ai-commands-analyze-depth"
              onClick={() => handleEnhance("ANALYZE", undefined, "MORE_DEPTH")}
            >
              Write with more depth
            </DropdownMenuItem>

            <DropdownMenuItem
              data-testid="ai-commands-analyze-opposing"
              onClick={() =>
                handleEnhance("ANALYZE", undefined, "OPPOSING_ARGUMENT")
              }
            >
              Write opposing argument
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuItem
          data-testid="ai-commands-summarize"
          onClick={() => handleEnhance("SUMMARIZE")}
        >
          Summarize
        </DropdownMenuItem>

        <DropdownMenuItem
          data-testid="ai-commands-make-longer"
          onClick={() => handleEnhance("MAKE_LONGER")}
        >
          Make longer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
