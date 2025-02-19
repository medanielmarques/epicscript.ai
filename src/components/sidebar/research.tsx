import { api } from "@/utils/api"
import { useRouter } from "next/router"

export function Chat() {
  const router = useRouter()
  const { scriptId } = router.query as { scriptId: string }

  return <div>Chat With AI</div>
}
