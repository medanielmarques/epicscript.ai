import { useAutoSave } from "@/hooks/use-auto-save"
import { useScriptEditor } from "@/hooks/use-script-editor"
import { Editor } from "@tiptap/react"
import { createContext, useContext } from "react"

type ScriptEditorContextProviderProps = {
  editor: Editor | null
  isReadOnly: boolean
}

const ScriptEditorContext =
  createContext<ScriptEditorContextProviderProps | null>(null)

export function ScriptEditorProvider({
  children,
  editor,
  isReadOnly,
  scriptId,
}: {
  children: React.ReactNode
  editor: Editor | null
  isReadOnly: boolean
  scriptId: string
}) {
  useAutoSave({
    editor,
    scriptId,
    isReadOnly,
  })

  return (
    <ScriptEditorContext.Provider value={{ editor, isReadOnly }}>
      {children}
    </ScriptEditorContext.Provider>
  )
}

export function useScriptEditorContext() {
  const context = useContext(ScriptEditorContext)

  if (!context) {
    throw new Error(
      "useScriptEditorContext must be used within a ScriptEditorProvider",
    )
  }

  return context
}
