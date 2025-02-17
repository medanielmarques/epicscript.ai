import { useRouter } from "next/router"

export function useScriptId() {
  const router = useRouter()
  return router.query.scriptId as string
}
