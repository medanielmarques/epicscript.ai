import { GeneratingScreen } from "@/components/editor/generating-screen"
import { GuidedChat } from "@/components/editor/guided-chat"
import { OutlineMode } from "@/components/editor/outline-mode"
import { ScriptSummary } from "@/components/editor/script-summary"
import { WritingMode } from "@/components/editor/writing-mode"
import { useState } from "react"

export type AppMode =
  | "guided"
  | "summary"
  | "generating"
  | "outline"
  | "writing"

export interface ScriptData {
  topic: string
  tone: string
  audience: string
  duration: number
  targetWords: number
  creditsUsed: number
  keyPoints: string[]
  objective?: string
  customQuestions?: { question: string; answer: string }[]
  outline?: string
  generatedScript?: string
  structure?: {
    hook: string
    outline: string[]
    payoff: string
    conclusion: string
  }
}

interface ScriptFlowProps {
  onComplete?: (data: ScriptData) => void
}

export function ScriptFlow({ onComplete }: ScriptFlowProps) {
  const [mode, setMode] = useState<AppMode>("guided")
  const [progress, setProgress] = useState(20)
  const [scriptData, setScriptData] = useState<ScriptData>({
    topic: "",
    tone: "",
    audience: "",
    duration: 0,
    targetWords: 0,
    creditsUsed: 0,
    keyPoints: [],
  })

  const handleGuidedComplete = (data: ScriptData) => {
    setScriptData(data)
    setMode("summary")
  }

  const handleSummaryConfirm = () => {
    setMode("generating")
  }

  const handleGeneratingComplete = (outline: string) => {
    setScriptData((prev) => ({ ...prev, outline }))
    setMode("outline")
  }

  const handleOutlineComplete = (script: string) => {
    setScriptData((prev) => ({ ...prev, generatedScript: script }))
    setMode("writing")
  }

  const handleWritingComplete = (finalScript: string) => {
    const finalData = { ...scriptData, generatedScript: finalScript }
    setScriptData(finalData)
    onComplete?.(finalData)
  }

  const handleBack = () => {
    switch (mode) {
      case "summary":
        setMode("guided")
        break
      case "generating":
        setMode("summary")
        break
      case "outline":
        setMode("generating")
        break
      case "writing":
        setMode("outline")
        break
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {mode === "guided" && (
        <GuidedChat
          onComplete={handleGuidedComplete}
          onProgressUpdate={setProgress}
        />
      )}

      {mode === "summary" && (
        <ScriptSummary
          data={scriptData}
          onConfirm={handleSummaryConfirm}
          onBack={handleBack}
        />
      )}

      {mode === "generating" && (
        <GeneratingScreen
          data={scriptData}
          onComplete={handleGeneratingComplete}
        />
      )}

      {mode === "outline" && (
        <OutlineMode
          data={scriptData}
          onComplete={handleOutlineComplete}
          onBack={handleBack}
        />
      )}

      {mode === "writing" && (
        <WritingMode
          data={scriptData}
          onComplete={handleWritingComplete}
          onBack={handleBack}
        />
      )}
    </div>
  )
}
