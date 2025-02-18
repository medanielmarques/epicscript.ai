import { Button } from "@/components/ui/button"
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  AnalysisType,
  EnhancementType,
  SimplificationStyle,
} from "@/server/api/routers/ai"
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useState } from "react"

type AICommandsMenuProps = {
  editor: Editor | null
}

export function AICommandsMenu({ editor }: AICommandsMenuProps) {
  const [prompt, setPrompt] = useState("")
  const [answer, setAnswer] = useState<string | null>(null)
  const { mutate: askAI, isPending: isPendingAskAI } = api.ai.ask.useMutation()
  const { mutate: enhance } = api.ai.enhance.useMutation()

  const handleAsk = () => {
    if (!editor) return

    const { from, to } = editor.state.selection
    const selectedText = editor.view.state.doc.textBetween(from, to)

    // Add loading mark to selected text
    editor
      .chain()
      .focus()
      .setTextSelection({ from, to })
      .setMark("loading")
      .run()

    askAI(
      {
        prompt: `${prompt}\n\nText: ${selectedText}`,
      },
      {
        onSuccess: (data) => {
          // Remove loading mark and update text
          editor
            .chain()
            .focus()
            .setTextSelection({ from, to })
            .unsetMark("loading")
            .insertContent(data.content)
            .run()

          setAnswer(data.content)
          setPrompt("")
        },
        onError: () => {
          // Remove loading mark
          editor
            .chain()
            .focus()
            .setTextSelection({ from, to })
            .unsetMark("loading")
            .run()
        },
      },
    )
  }

  const handleEnhance = (
    type: keyof typeof EnhancementType,
    style?: keyof typeof SimplificationStyle,
    analysisType?: keyof typeof AnalysisType,
  ) => {
    if (!editor) return

    const { from, to } = editor.state.selection
    const selectedText = editor.view.state.doc.textBetween(from, to)

    // Add loading mark to selected text
    editor
      .chain()
      .focus()
      .setTextSelection({ from, to })
      .setMark("loading")
      .run()

    enhance(
      {
        text: selectedText,
        type: type as any,
        style: style as any,
        analysisType: analysisType as any,
      },
      {
        onSuccess: (data) => {
          // Remove loading mark and update text
          editor
            .chain()
            .focus()
            .setTextSelection({ from, to })
            .unsetMark("loading")
            .insertContent(data.content)
            .run()
        },
        onError: () => {
          // Remove loading mark
          editor
            .chain()
            .focus()
            .setTextSelection({ from, to })
            .unsetMark("loading")
            .run()
        },
      },
    )
  }

  return (
    <DropdownMenuContent className="w-64" align="start">
      {/* <div className="flex flex-col gap-2 p-2">
        <Input
          data-testid="ai-commands-prompt-input"
          placeholder="Ask anything about the text..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAsk()
            }
          }}
        />
        <Button
          data-testid="ai-commands-ask-button"
          size="sm"
          className="w-full"
          onClick={handleAsk}
          disabled={!prompt || isPendingAskAI}
        >
          {isPendingAskAI ? "Thinking..." : "Ask"}
        </Button>
        {answer && (
          <div
            data-testid="ai-commands-answer"
            className="mt-2 rounded-md bg-muted p-3 text-sm"
          >
            {answer}
          </div>
        )}
      </div> */}

      {/* <DropdownMenuSeparator /> */}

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
  )
}
