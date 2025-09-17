import { api } from "@/utils/api"
import { type NextRouter } from "next/router"

export function useGetScript(router: NextRouter) {
  const { scriptId } = router.query as { scriptId: string }

  const {
    data: script,
    isLoading: isScriptLoading,
    error: scriptError,
  } = api.script.get.useQuery(
    {
      id: scriptId,
    },
    {
      enabled: !!scriptId,
      refetchOnWindowFocus: false,
      retry: false,
    },
  )

  return { script, isScriptLoading, scriptError }
}
