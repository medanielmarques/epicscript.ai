import { GeneratingScreen } from "@/components/editor/generating-screen"
import { GuidedChat } from "@/components/editor/guided-chat"
import { OutlineMode } from "@/components/editor/outline-mode"
import { ScriptSummary } from "@/components/editor/script-summary"
import { ScriptData, ScriptMessage } from "@/components/editor/types"
import { WritingMode } from "@/components/editor/writing-mode"
import { useState } from "react"

export type AppMode =
  | "guided"
  | "summary"
  | "generating"
  | "outline"
  | "writing"

interface ScriptFlowProps {
  onComplete?: (data: ScriptData) => void
}

export function ScriptFlow({ onComplete }: ScriptFlowProps) {
  const [mode, setMode] = useState<AppMode>("guided")
  const [scriptData, setScriptData] = useState<ScriptData>({
    topic: "",
    angle: null,
    messages: [],
    duration: 0,
    targetWords: 0,
    creditsUsed: 0,
  })
  const [shouldRestoreChat, setShouldRestoreChat] = useState(false)

  const handleGuidedComplete = (data: ScriptData) => {
    setScriptData(data)
    setMode("summary")
    setShouldRestoreChat(false)
  }

  const handleSummaryConfirm = () => {
    setMode("generating")
  }

  const handleDurationChange = (
    duration: number,
    words: number,
    credits: number,
  ) => {
    setScriptData((prev) => ({
      ...prev,
      duration,
      targetWords: words,
      creditsUsed: credits,
    }))
  }

  const handleGeneratingComplete = (outline: string) => {
    setScriptData((prev) => ({ ...prev, outline }))
    setMode("outline")
  }

  const handleWritingComplete = (finalScript: string) => {
    const finalData = { ...scriptData, generatedScript: finalScript }
    setScriptData(finalData)
    onComplete?.(finalData)
  }

  const handleBack = () => {
    switch (mode) {
      case "summary":
        setShouldRestoreChat(true)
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
    <div className="bg-background">
      {mode === "guided" && (
        <GuidedChat
          onComplete={handleGuidedComplete}
          onProgressUpdate={() => {}}
          initialData={shouldRestoreChat ? scriptData : undefined}
        />
      )}

      {mode === "summary" && (
        <ScriptSummary
          data={scriptData}
          onConfirm={handleSummaryConfirm}
          onBack={handleBack}
          onDurationChange={handleDurationChange}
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
          onMessagesUpdate={(messages) =>
            setScriptData((prev) => ({ ...prev, messages }))
          }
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
