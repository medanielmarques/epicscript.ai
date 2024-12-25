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
import { api } from "@/utils/api"
import { Editor } from "@tiptap/react"
import { useState } from "react"

type AICommandsMenuProps = {
  editor: Editor | null
}

export function AICommandsMenu({ editor }: AICommandsMenuProps) {
  const [prompt, setPrompt] = useState("")
  const [answer, setAnswer] = useState<string | null>(null)
  const utils = api.useUtils()
  const { mutate: askAI, isLoading: isAsking } = api.ai.ask.useMutation()
  const { mutate: enhance } = api.ai.enhance.useMutation()

  const handleAsk = () => {
    if (!editor) return

    const selectedText = editor.view.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
    )

    askAI(
      {
        prompt: `${prompt}\n\nText: ${selectedText}`,
      },
      {
        onSuccess: (data) => {
          setAnswer(data.content)
          setPrompt("")
        },
      },
    )
  }

  const handleEnhance = (
    type: string,
    style?: string,
    analysisType?: string,
  ) => {
    if (!editor) return

    const selectedText = editor.view.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
    )

    enhance(
      {
        text: selectedText,
        type: type as any,
        style: style as any,
        analysisType: analysisType as any,
      },
      {
        onSuccess: (data) => {
          editor.chain().focus().insertContent(data.content).run()
        },
      },
    )
  }

  return (
    <DropdownMenuContent className="w-64" align="start">
      <div className="flex flex-col gap-2 p-2">
        <Input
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
          size="sm"
          className="w-full"
          onClick={handleAsk}
          disabled={!prompt || isAsking}
        >
          {isAsking ? "Thinking..." : "Ask"}
        </Button>
        {answer && (
          <div className="mt-2 rounded-md bg-muted p-3 text-sm">{answer}</div>
        )}
      </div>

      <DropdownMenuSeparator />

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Simplify</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem onClick={() => handleEnhance("simplify", "funny")}>
            Funny
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleEnhance("simplify", "casual")}>
            Casual
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleEnhance("simplify", "bold")}>
            Bold
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleEnhance("simplify", "persuasive")}
          >
            Persuasive
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleEnhance("simplify", "earnest")}
          >
            Earnest
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Analyze</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem
            onClick={() => handleEnhance("analyze", undefined, "more_depth")}
          >
            Write with more depth
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleEnhance("analyze", undefined, "opposing_argument")
            }
          >
            Write opposing argument
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      <DropdownMenuItem onClick={() => handleEnhance("summarize")}>
        Summarize
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => handleEnhance("make_longer")}>
        Make longer
      </DropdownMenuItem>
    </DropdownMenuContent>
  )
}
