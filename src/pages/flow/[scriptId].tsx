import { useGetScript } from "@/hooks/script/use-get-script"
import { useSyncDataStyle } from "@/hooks/use-sync-data-style"
import { useSyncDataTheme } from "@/hooks/use-sync-data-theme"
import { useRouter } from "next/router"

export default function FlowPage() {
  const router = useRouter()

  const { script, isScriptLoading, scriptError } = useGetScript(router)

  useSyncDataStyle()
  useSyncDataTheme()

  return <div>FlowPage</div>
}
