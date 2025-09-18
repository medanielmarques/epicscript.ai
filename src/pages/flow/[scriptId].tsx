import { Header } from "@/components/editor/header"
import { MetaTags } from "@/components/meta-tags"
import { useGetScript } from "@/hooks/script/use-get-script"
import { useSyncDataStyle } from "@/hooks/use-sync-data-style"
import { useSyncDataTheme } from "@/hooks/use-sync-data-theme"
import { ScriptEditorProvider } from "@/providers/script-editor-provider"
import { useUser } from "@clerk/nextjs"
import { useRouter } from "next/router"

export default function FlowPage() {
  useSyncDataStyle()
  useSyncDataTheme()
  const router = useRouter()

  const { script, isScriptLoading, scriptError } = useGetScript(router)
  const { user } = useUser()
  const isReadOnly = script?.userId !== user?.id

  return (
    <ScriptEditorProvider
      isReadOnly={isReadOnly}
      initialContent={script?.content}
    >
      <MetaTags />

      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <Header script={script} />
      </div>
    </ScriptEditorProvider>
  )
}
