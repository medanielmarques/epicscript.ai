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
  mode?: AppMode
  onModeChange?: (mode: AppMode) => void
}

export function ScriptFlow({
  onComplete,
  mode: externalMode,
  onModeChange,
}: ScriptFlowProps) {
  const [internalMode, setInternalMode] = useState<AppMode>("guided")
  const mode = externalMode ?? internalMode
  const [scriptData, setScriptData] = useState<ScriptData>({
    topic: "",
    angle: null,
    messages: [],
    duration: 0,
    targetWords: 0,
    creditsUsed: 0,
  })
  const [shouldRestoreChat, setShouldRestoreChat] = useState(false)

  const handleModeChange = (newMode: AppMode) => {
    if (!externalMode) {
      setInternalMode(newMode)
    }
    onModeChange?.(newMode)
  }

  const handleGuidedComplete = (data: ScriptData) => {
    setScriptData(data)
    handleModeChange("summary")
    setShouldRestoreChat(false)
  }

  const handleSummaryConfirm = () => {
    handleModeChange("generating")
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
    handleModeChange("outline")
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
        handleModeChange("guided")
        break
      case "generating":
        handleModeChange("summary")
        break
      case "outline":
        handleModeChange("generating")
        break
      case "writing":
        handleModeChange("outline")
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
